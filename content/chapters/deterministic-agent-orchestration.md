---
title: Deterministic Agent Orchestration
subtitle: State machines, structured streaming, and prompt caching
description: Design predictable and reliable multi-agent workflows using state-chart based execution, optimized model routing, and token budget management.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapters 1-16 completed
learningObjectives:
  - Model complex agent workflows using structured state machines
  - Route tasks dynamically across multi-model networks to minimize cost
  - Stream intermediate agent thoughts and tool calls to the frontend
  - Format prompts to maximize prompt cache hits
keyConcepts:
  - State Charts & XState
  - Model Routers
  - Action Streaming
  - Context Window Caching
---

# Chapter 31: Deterministic Agent Orchestration

Autonomous agents running in unconstrained loops (e.g., "ReAct" loops) are powerful for open-ended exploration but notorious for reliability issues. In a production environment, agents can easily hallucinate transitions, fall into infinite loops, select incorrect tools, or consume excessive tokens. To build reliable systems, we must transition from fully autonomous loops to **deterministic agent orchestration**.

---

## 1. Deterministic State Machines for Agents

Instead of letting the language model determine its next step completely dynamically, we define a strict state machine. The LLM's only job is to evaluate inputs and choose outputs *within the bounds of the active state*. The system controls the transitions.

```
┌──────────────┐      Success      ┌────────────────┐
│  PLANNING    ├──────────────────>│   EXECUTION    │
└──────┬───────┘                   └───────┬────────┘
       │                                   │
       │ Fail                              │ Fail / Error
       ▼                                   ▼
┌──────────────┐      Retry Limit  ┌────────────────┐
│  RETRY_PLAN  │<──────────────────┤   RETRY_EXEC   │
└──────┬───────┘                   └───────┬────────┘
       │                                   │
       │ Max Exceeded                      │ Max Exceeded
       └─────────────────┬─────────────────┘
                         ▼
                 ┌──────────────┐
                 │ HUMAN_IN_LOOP│
                 └──────────────┘
```

### Designing a Custom State Machine in TypeScript

Here is a simplified design pattern for orchestrating an agent using a state chart structure:

```typescript
type AgentState = 'PLANNING' | 'EXECUTE_TOOL' | 'VALIDATE' | 'HUMAN_REVIEW' | 'SUCCESS' | 'FAILED';

interface AgentContext {
  task: string;
  plan: string[];
  currentStep: number;
  toolOutput: string;
  errors: string[];
  retries: number;
}

class DeterministicAgent {
  private state: AgentState = 'PLANNING';
  private context: AgentContext;

  constructor(task: string) {
    this.context = {
      task,
      plan: [],
      currentStep: 0,
      toolOutput: '',
      errors: [],
      retries: 0,
    };
  }

  async run() {
    while (this.state !== 'SUCCESS' && this.state !== 'FAILED') {
      switch (this.state) {
        case 'PLANNING':
          this.state = await this.handlePlanning();
          break;
        case 'EXECUTE_TOOL':
          this.state = await this.handleExecuteTool();
          break;
        case 'VALIDATE':
          this.state = await this.handleValidation();
          break;
        case 'HUMAN_REVIEW':
          this.state = await this.handleHumanReview();
          break;
      }
    }
    return this.state === 'SUCCESS';
  }

  private async handlePlanning(): Promise<AgentState> {
    try {
      // Call LLM to break down task into structured list of steps
      const steps = await callLLMToPlan(this.context.task);
      this.context.plan = steps;
      return 'EXECUTE_TOOL';
    } catch (err: any) {
      this.context.errors.push(err.message);
      return 'FAILED';
    }
  }

  private async handleExecuteTool(): Promise<AgentState> {
    const currentStep = this.context.plan[this.context.currentStep];
    try {
      this.context.toolOutput = await runStepTool(currentStep);
      return 'VALIDATE';
    } catch (err: any) {
      this.context.retries++;
      if (this.context.retries > 3) {
        return 'HUMAN_REVIEW';
      }
      return 'EXECUTE_TOOL'; // Retry state
    }
  }

  private async handleValidation(): Promise<AgentState> {
    const isValid = await verifyOutput(this.context.toolOutput);
    if (isValid) {
      this.context.currentStep++;
      if (this.context.currentStep >= this.context.plan.length) {
        return 'SUCCESS';
      }
      return 'EXECUTE_TOOL';
    }
    return 'FAILED';
  }

  private async handleHumanReview(): Promise<AgentState> {
    // Suspend and await manual approval or refinement instructions
    const userInstruction = await getHumanFeedback(this.context);
    if (userInstruction.action === 'RETRY') {
      this.context.retries = 0;
      return 'EXECUTE_TOOL';
    }
    return 'FAILED';
  }
}
```

---

## 2. Model Router Networks

To minimize token cost and response latency, you should not send every query to the most capable (and expensive) model. Instead, build a **Model Router** that maps tasks dynamically:

```
                      ┌───────────────┐
                      │  USER QUERY   │
                      └───────+───────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Classifier Node  │ (Fast/Cheap Model)
                    └────+────────+────┘
                         │        │
             Simple Task │        │ Complex / Creative Task
                         ▼        ▼
                ┌───────────┐  ┌───────────┐
                │ gpt-4o-mini│  │ claude-3.5│
                │   (0.15$) │  │  (3.00$)  │
                └───────────┘  └───────────┘
```

### Implementing a Classification Router

```typescript
async function routeQuery(query: string): Promise<string> {
  // Use a fast, cost-efficient model to categorize the request complexity
  const classification = await callCheapModel({
    system: "Classify the input query as either 'SIMPLE' (single retrieval, basic configuration, formatting) or 'COMPLEX' (multi-step reasoning, mathematical proof, creative coding). Return ONLY the word.",
    prompt: query,
  });

  if (classification.trim() === 'SIMPLE') {
    return callCheapModel({ prompt: query });
  } else {
    return callPremiumModel({ prompt: query });
  }
}
```

---

## 3. Real-Time Streaming and User Experience (UX)

When agents perform multi-step actions (such as running tools or reasoning over documents), users face significant latency. A blank loading screen is unacceptable. You must stream both **thought processes (reasoning)** and **tool invocations**.

### Server-Sent Events (SSE) Interface

```typescript
// Next.js Route Handler for agent status streaming
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const task = searchParams.get("task") || "";

  const responseStream = new TransformStream();
  const writer = responseStream.writable.getWriter();
  const encoder = new TextEncoder();

  // Run the agent asynchronously and emit events
  runAgentWithCallbacks(task, {
    onThought: (thought) => {
      writer.write(encoder.encode(`event: thought\ndata: ${JSON.stringify({ thought })}\n\n`));
    },
    onToolStart: (toolName, args) => {
      writer.write(encoder.encode(`event: tool_start\ndata: ${JSON.stringify({ toolName, args })}\n\n`));
    },
    onToolEnd: (output) => {
      writer.write(encoder.encode(`event: tool_end\ndata: ${JSON.stringify({ output })}\n\n`));
    },
    onComplete: (result) => {
      writer.write(encoder.encode(`event: complete\ndata: ${JSON.stringify({ result })}\n\n`));
      writer.close();
    }
  });

  return new Response(responseStream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
```

---

## 4. Prompt Caching and Cost Management

Modern models (like Claude 3.5 Sonnet and Gemini 1.5 Pro) support prompt caching. This allows you to store long system instructions, documentation context, and developer templates in memory, significantly lowering execution costs and speeding up processing times.

### Maximizing Cache Hits

To ensure prompt caches are hit consistently, structure your prompt payload with static elements at the beginning, followed by dynamic state variables at the end:

1. **System Instructions** (Highly Static - Always Cached)
2. **Reference Documentation / Context** (Static - Cached)
3. **Few-Shot Examples** (Static - Cached)
4. **Chat History** (Slow-moving - Partially Cached)
5. **Current User Query & Date** (Dynamic - Never Cached)

> [!TIP]
> Ensure the static context prefix contains at least 1,024 tokens to trigger prompt caching features in most enterprise model endpoints.
