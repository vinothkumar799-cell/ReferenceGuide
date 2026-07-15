---
title: Multi-Agent Patterns
subtitle: Orchestrate Specialized AI Agents for Complex Workflows
description: "Go beyond single-agent patterns. Implement multi-agent architectures: agentic RAG, tool-use patterns, agent handoffs, supervisor agents, and parallel agent execution. Use agent SDKs to build resilient, collaborative AI systems."
estimatedTime: "3-4 hours"
difficulty: Advanced
prerequisites:
  - Chapters 1-15 completed
  - Complete project running with AI features
  - LLM API access (OpenAI / Anthropic)
learningObjectives:
  - Design multi-agent architectures with specialized roles
  - Implement agentic RAG with retrieval and synthesis agents
  - Build tool-use patterns where agents call APIs and databases
  - Create supervisor agents that delegate and coordinate
  - Implement agent handoffs for complex workflows
  - Use agent SDKs (LangGraph, CrewAI, AutoGen)
keyConcepts:
  - Multi-Agent Architecture Patterns
  - Agentic RAG (Retrieval + Synthesis)
  - Tool-Use & Function Calling
  - Supervisor / Orchestrator Agent Pattern
  - Agent Handoffs & Escalation
  - Parallel Agent Execution
  - LangGraph / CrewAI / AutoGen
  - Agent Memory & State Management
---

# Chapter 16: Multi-Agent Patterns

## Orchestrate Specialized AI Agents for Complex Workflows

---

### Learning Objectives

By the end of this chapter, you will be able to:
- Design multi-agent architectures with specialized roles
- Implement agentic RAG with retrieval and synthesis agents
- Build tool-use patterns where agents call APIs and databases
- Create supervisor agents that delegate and coordinate
- Implement agent handoffs for complex workflows
- Use agent SDKs (LangGraph, CrewAI, AutoGen)

---

### Time Estimate: 3-4 hours

### Prerequisites
- Chapters 1-15 completed
- A complete project running with AI features (LLM integration, RAG pipeline)
- LLM API access (OpenAI or Anthropic)
- Node.js 18+ and npm

---

## 16.1 Why Multi-Agent?

So far, every AI feature you have built uses a single agent — one LLM call, one prompt, one response. That works well for straightforward tasks: summarize a document, answer a question, classify content. But real-world problems are rarely that simple.

### Limits of Single-Agent Systems

A single agent faces three hard constraints:

**Context overflow.** LLMs have finite context windows (typically 8K-200K tokens). A single agent that must hold an entire codebase, a conversation history, tool results, and user instructions will quickly exceed this limit. Responses degrade as the context fills with noise.

**Task complexity.** Complex tasks require multiple reasoning steps, diverse knowledge domains, and sequential dependencies. A single agent must hold all of this in one reasoning chain, making errors more likely at each step. Research shows that specialized agents outperform generalist agents on complex multi-step tasks by 20-40%.

**Specialized knowledge.** One model cannot be an expert in everything. A code-review agent needs deep knowledge of your tech stack. A customer-support agent needs access to your product catalog. A data-analysis agent needs SQL expertise. Forcing one agent to do all three produces mediocre results in each.

### Multi-Agent Advantages

Multi-agent architectures decompose complexity the same way human teams do:

| Advantage | Why It Matters |
|-----------|---------------|
| **Specialization** | Each agent masters one domain or skill |
| **Parallel execution** | Independent tasks run concurrently, reducing total time |
| **Fault isolation** | One agent failing doesn't crash the entire system |
| **Context management** | Each agent only holds relevant context |
| **Escape from context limits** | Work is distributed across agents, each with a fresh window |

### The Four-Role Model Recap

In Chapter 1, we introduced four AI agent roles that build software together:

```
┌─────────────┐     ┌──────────────┐
│  Architect   │     │  Frontend    │
│  (Design)    │────►│  (UI Code)   │
└──────┬───────┘     └──────┬───────┘
       │                    │
       ▼                    ▼
┌─────────────┐     ┌──────────────┐
│  Backend     │     │  Reviewer    │
│  (API / DB)  │◄────│  (QA / Test) │
└─────────────┘     └──────────────┘
```

This is a multi-agent system. The same pattern applies to any domain — not just software development. The key insight: **define agents by their expertise, not by the tools they use.**

### Real-World Multi-Agent Systems

- **GitHub Copilot Workspace**: Multiple agents handle planning, coding, testing, and review
- **AutoGPT**: Autonomous agents decompose goals into sub-tasks
- **Microsoft Copilot Studio**: Orchestrator routes queries to specialized Copilots
- **Cognition's Devin**: A commander agent delegates to tool-specific agents

---

## 16.2 Multi-Agent Architecture Patterns

There are five fundamental patterns for structuring multi-agent systems. The right choice depends on the task structure, communication needs, and fault tolerance requirements.

### Supervisor Pattern

One agent acts as a supervisor (orchestrator) that receives tasks, decomposes them, and delegates to worker agents. Workers return results to the supervisor, which synthesizes the final output.

```
┌──────────────────────────────────────────────────┐
│                   Supervisor                      │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────┐ │
│  │  Worker A    │  │  Worker B    │  │  Worker C  │ │
│  │ (Research)   │  │ (Analysis)   │  │ (Writing)  │ │
│  └─────────────┘  └─────────────┘  └───────────┘ │
│                         │                          │
│                         ▼                          │
│                  Final Output                      │
└──────────────────────────────────────────────────┘
```

**Best for**: Tasks that require planning and decomposition (e.g., generate a report, review a PR).

```mermaid
graph TD
    S[Supervisor] --> W1[Worker: Retrieval]
    S --> W2[Worker: Analysis]
    S --> W3[Worker: Synthesis]
    W1 --> S
    W2 --> S
    W3 --> S
    S --> O[Final Output]
```

### Pipeline Pattern

Agents are arranged in a sequence. Each agent receives the output of the previous agent, processes it, and passes it forward. No agent communicates laterally.

```
User Input ──► Agent A ──► Agent B ──► Agent C ──► Final Output
               (Parse)     (Process)    (Format)
```

**Best for**: Linear workflows with clear stages (e.g., data ingestion, transformation, loading).

```mermaid
graph LR
    I[Input] --> A[Agent: Parse]
    A --> B[Agent: Validate]
    B --> C[Agent: Enrich]
    C --> D[Agent: Format]
    D --> O[Output]
```

### Debate Pattern

Multiple agents receive the same task and produce independent answers. They then discuss, critique, and converge on a consensus. This reduces hallucination and bias.

```
          ┌──────────────┐
   ┌──────┤  Agent A     ├──────┐
   │      │ (Proposer)   │      │
   │      └──────────────┘      │
   │                            │
   ▼                            ▼
┌──────────────────────────────────────┐
│          Debate / Discussion          │
│  (Agents share reasoning, critique)   │
└──────────────────────────────────────┘
   │                            │
   │      ┌──────────────┐      │
   ├──────┤  Agent B     ├──────┤
   │      │ (Critic)     │      │
   │      └──────────────┘      │
   │                            │
   │      ┌──────────────┐      │
   └──────┤  Agent C     ├──────┘
          │ (Validator)  │
          └──────────────┘
```

**Best for**: High-stakes decisions, code review, fact verification.

### RAG Pattern (Specialist Retrieval + Synthesis)

Instead of one agent doing retrieval and generation in a single call, split the responsibilities. A retrieval agent finds and filters relevant documents. A synthesis agent constructs the answer from the retrieved context.

```
User Question
     │
     ▼
┌─────────────────────┐
│ Retrieval Agent       │
│ - Query refinement    │
│ - Source selection    │
│ - Relevance filter    │
└─────────┬───────────┘
          │ Context
          ▼
┌─────────────────────┐
│ Synthesis Agent       │
│ - Context integration │
│ - Citation tracking   │
│ - Confidence scoring  │
└─────────┬───────────┘
          │
          ▼
    Answer + Sources
```

**Best for**: Question answering over large document collections.

### Mesh Pattern

Agents communicate peer-to-peer, each deciding which other agents to contact based on the task. No central coordinator exists.

```
    ┌──────────┐
    │  Agent A  │◄──────► Agent B
    └────┬─────┘          └────┬─────┘
         │                     │
         ▼                     ▼
    ┌──────────┐          ┌──────────┐
    │  Agent C  │◄────────►│  Agent D  │
    └──────────┘          └──────────┘
```

**Best for**: Complex, dynamic workflows where the path isn't known in advance (e.g., autonomous research agents).

### Choosing a Pattern

| Pattern | Coordination | Scalability | Fault Tolerance | Complexity |
|---------|-------------|-------------|-----------------|------------|
| Supervisor | Centralized | High | Medium (single point of failure) | Medium |
| Pipeline | Sequential | Medium | Low (one break stops chain) | Low |
| Debate | Peer-to-peer | Low | High | High |
| RAG | Specialist pair | High | Medium | Medium |
| Mesh | Decentralized | High | High | Very High |

Start with the supervisor pattern — it is the most intuitive and widely used. Graduate to mesh as your system evolves.

---

## 16.3 Agentic RAG

Standard RAG (Chapter 14) does retrieval and generation in one step: embed query, search vector store, feed context to LLM, get answer. **Agentic RAG** splits this into two or more specialized agents, each with agency to make decisions.

### Why Split Retrieval and Synthesis?

A single RAG pipeline has no room for nuance. It retrieves top-K documents blindly, stuffs them into context, and hopes the LLM makes sense of it. Agentic RAG lets each stage exercise judgment:

**Retrieval Agent can:**
- Reformulate vague queries into precise search terms
- Decide how many documents to retrieve (adaptive K)
- Filter irrelevant results before passing them on
- Try multiple retrieval strategies (keyword + vector + hybrid)
- Ask clarifying questions if the query is ambiguous

**Synthesis Agent can:**
- Select which retrieved documents to actually use
- Weight sources by relevance and recency
- Track citations per claim
- Score its own confidence in the answer
- Request additional context from the retrieval agent

### Retrieval Agent Implementation

```typescript
interface RetrievedDocument {
  id: string;
  content: string;
  metadata: Record<string, unknown>;
  relevanceScore: number;
}

class RetrievalAgent {
  private openai: OpenAI;
  private vectorStore: VectorStore;

  constructor(vectorStore: VectorStore) {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.vectorStore = vectorStore;
  }

  async retrieve(query: string): Promise<RetrievedDocument[]> {
    const refinedQuery = await this.refineQuery(query);

    const [vectorResults, keywordResults] = await Promise.all([
      this.vectorSearch(refinedQuery),
      this.keywordSearch(refinedQuery),
    ]);

    const merged = this.mergeResults(vectorResults, keywordResults);
    const filtered = merged.filter((d) => d.relevanceScore > 0.65);

    return filtered
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 10);
  }

  private async refineQuery(raw: string): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a search query optimizer. Rewrite the user's request into 2-3 concise search queries that will retrieve the most relevant documents. Return a JSON array of strings.`,
        },
        { role: 'user', content: raw },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content ?? '{}');
    return parsed.queries?.[0] ?? raw;
  }

  private async vectorSearch(query: string): Promise<RetrievedDocument[]> {
    return this.vectorStore.similaritySearch(query, 10);
  }

  private async keywordSearch(query: string): Promise<RetrievedDocument[]> {
    return this.vectorStore.keywordSearch(query, 5);
  }

  private mergeResults(
    a: RetrievedDocument[],
    b: RetrievedDocument[]
  ): RetrievedDocument[] {
    const seen = new Set<string>();
    return [...a, ...b].filter((doc) => {
      if (seen.has(doc.id)) return false;
      seen.add(doc.id);
      return true;
    });
  }
}
```

### Synthesis Agent Implementation

```typescript
interface SynthesisResult {
  answer: string;
  citations: { claim: string; sourceIds: string[] }[];
  confidence: number;
  needsMoreContext: boolean;
}

class SynthesisAgent {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async synthesize(
    query: string,
    documents: RetrievedDocument[]
  ): Promise<SynthesisResult> {
    const context = documents
      .map((d, i) => `[Doc ${i + 1}] (score: ${d.relevanceScore.toFixed(2)})\n${d.content}`)
      .join('\n\n---\n\n');

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a synthesis agent. Answer the user's question using ONLY the provided documents.
For each claim you make, cite the document number(s).
Rate your confidence (0.0-1.0) based on how well the documents support the answer.
If the documents don't contain enough information to answer confidently, set needsMoreContext to true.

Return JSON with:
{
  "answer": "your answer with [Doc N] citations",
  "citations": [{ "claim": "summary of claim", "sourceIds": ["Doc 1"] }],
  "confidence": 0.95,
  "needsMoreContext": false
}`,
        },
        { role: 'user', content: `Question: ${query}\n\nDocuments:\n${context}` },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    });

    return JSON.parse(response.choices[0]?.message?.content ?? '{}');
  }
}
```

### Orchestrating the Agentic RAG Flow

```typescript
async function agenticRAG(query: string): Promise<SynthesisResult> {
  const store = new VectorStore(/* ... */);
  const retriever = new RetrievalAgent(store);
  const synthesizer = new SynthesisAgent();

  const documents = await retriever.retrieve(query);

  if (documents.length === 0) {
    return {
      answer: 'I could not find relevant documents to answer your question.',
      citations: [],
      confidence: 0,
      needsMoreContext: true,
    };
  }

  const result = await synthesizer.synthesize(query, documents);

  if (result.needsMoreContext && documents.length < 20) {
    const broadenedQuery = await retriever.retrieve(query + ' additional information');
    const allDocs = [...documents, ...broadenedQuery];
    return synthesizer.synthesize(query, allDocs);
  }

  return result;
}
```

### Agentic RAG Prompt

```
Build an Agentic RAG system with two specialized agents:

1. Retrieval Agent:
   - Refines ambiguous queries before searching
   - Implements hybrid search (vector + keyword)
   - Filters results by relevance threshold
   - Reranks results before passing to synthesis

2. Synthesis Agent:
   - Cites specific sources for each claim
   - Scores confidence in its answer
   - Requests more context when uncertain

Use TypeScript with the OpenAI SDK.
```

---

## 16.4 Tool-Use Patterns

Agents are powerful, but they live in a text-only world. To affect real systems, they need **tools** — functions they can call to read data, write files, query databases, or invoke APIs.

### The Tool Registry Pattern

Instead of hard-coding tool calls in each agent, use a **tool registry**: a centralized, typed, discoverable collection of tools that agents can browse and invoke.

```typescript
interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  enum?: string[];
}

interface ToolDefinition {
  name: string;
  description: string;
  category: string;
  parameters: ToolParameter[];
  permissions: string[];
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

class ToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();

  register(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  getAllowedTools(agentRole: string): ToolDefinition[] {
    return Array.from(this.tools.values()).filter((t) =>
      t.permissions.includes('*') || t.permissions.includes(agentRole)
    );
  }

  async callTool(
    name: string,
    args: Record<string, unknown>,
    agentRole: string
  ): Promise<unknown> {
    const tool = this.tools.get(name);

    if (!tool) {
      throw new Error(`Tool "${name}" not found`);
    }

    if (!tool.permissions.includes('*') && !tool.permissions.includes(agentRole)) {
      throw new Error(`Agent "${agentRole}" not authorized to use "${name}"`);
    }

    return tool.execute(args);
  }

  toOpenAITools(agentRole: string): OpenAI.ChatCompletionTool[] {
    return this.getAllowedTools(agentRole).map((tool) => ({
      type: 'function' as const,
      function: {
        name: tool.name,
        description: tool.description,
        parameters: {
          type: 'object',
          properties: Object.fromEntries(
            tool.parameters.map((p) => [
              p.name,
              {
                type: p.type,
                description: p.description,
                ...(p.enum ? { enum: p.enum } : {}),
              },
            ])
          ),
          required: tool.parameters.filter((p) => p.required).map((p) => p.name),
        },
      },
    }));
  }
}
```

### Registering Tools

```typescript
const registry = new ToolRegistry();

registry.register({
  name: 'query_database',
  description: 'Execute a SQL query on the application database',
  category: 'data',
  parameters: [
    {
      name: 'sql',
      type: 'string',
      description: 'The SQL query to execute (SELECT only)',
      required: true,
    },
  ],
  permissions: ['analyst', 'admin'],
  async execute(args) {
    const { sql } = args as { sql: string };
    if (!/^SELECT/i.test(sql as string)) {
      throw new Error('Only SELECT queries are allowed');
    }
    return prisma.$queryRawUnsafe(sql as string);
  },
});

registry.register({
  name: 'web_search',
  description: 'Search the web for current information',
  category: 'research',
  parameters: [
    {
      name: 'query',
      type: 'string',
      description: 'The search query',
      required: true,
    },
    {
      name: 'max_results',
      type: 'number',
      description: 'Maximum number of results (1-10)',
      required: false,
    },
  ],
  permissions: ['*'],
  async execute(args) {
    const { query, max_results = 5 } = args as { query: string; max_results?: number };
    return searchEngine.search(query, { limit: max_results });
  },
});

registry.register({
  name: 'read_file',
  description: 'Read the contents of a file in the workspace',
  category: 'filesystem',
  parameters: [
    {
      name: 'path',
      type: 'string',
      description: 'Relative path to the file',
      required: true,
    },
  ],
  permissions: ['reviewer', 'admin'],
  async execute(args) {
    const { path } = args as { path: string };
    return fs.readFileSync(path, 'utf-8');
  },
});
```

### Connecting Agents to the Tool Registry

```typescript
class ToolUsingAgent {
  private openai: OpenAI;
  private registry: ToolRegistry;
  private role: string;

  constructor(registry: ToolRegistry, role: string) {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.registry = registry;
    this.role = role;
  }

  async run(task: string): Promise<string> {
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: `You are a ${this.role} agent with access to tools.
Use tools when needed to complete the task.`,
      },
      { role: 'user', content: task },
    ];

    const tools = this.registry.toOpenAITools(this.role);

    while (true) {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages,
        tools: tools.length > 0 ? tools : undefined,
        tool_choice: 'auto',
      });

      const message = response.choices[0].message;

      if (!message.tool_calls || message.tool_calls.length === 0) {
        return message.content ?? '';
      }

      messages.push(message);

      for (const call of message.tool_calls) {
        const args = JSON.parse(call.function.arguments);
        try {
          const result = await this.registry.callTool(
            call.function.name,
            args,
            this.role
          );
          messages.push({
            role: 'tool',
            tool_call_id: call.id,
            content: JSON.stringify(result),
          });
        } catch (error) {
          messages.push({
            role: 'tool',
            tool_call_id: call.id,
            content: `Error: ${(error as Error).message}`,
          });
        }
      }
    }
  }
}
```

### Permission Model

Each tool defines which agent roles can use it. The supervisor defines the role-permission mapping:

| Role | Allowed Tool Categories |
|------|------------------------|
| `researcher` | web_search, read_document |
| `analyst` | query_database, export_csv |
| `writer` | format_text, generate_image |
| `reviewer` | read_file, run_linter |
| `admin` | all tools |

### Tool-Use Prompt

```
Create a tool registry for a multi-agent system. The registry should:

1. Support typed tool definitions with JSON Schema parameters
2. Implement role-based permissions per tool
3. Generate OpenAI-compatible tool definitions automatically
4. Handle errors gracefully and return them to the agent
5. Provide a callTool(name, args, role) method with authorization check

Register at least 3 tools: web search, database query, and file reader.
```

---

## 16.5 Supervisor Agent Pattern

The supervisor (or orchestrator) is the most important multi-agent pattern. It acts as the brain of the system: receiving tasks, planning execution, delegating to specialists, and synthesizing results.

### How a Supervisor Works

```
1. Receive complex task
2. Decompose into subtasks
3. Assign each subtask to the right worker
4. Monitor progress and handle errors
5. Collect results
6. Resolve conflicts between workers
7. Produce final output
```

### Supervisor Implementation

```typescript
interface WorkerSpec {
  name: string;
  role: string;
  description: string;
  tools: string[];
}

interface Subtask {
  id: string;
  description: string;
  assignedTo: string;
  result?: string;
  error?: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

interface SupervisorResult {
  finalAnswer: string;
  subtasks: Subtask[];
  workerContributions: Record<string, string>;
}

class SupervisorAgent {
  private openai: OpenAI;
  private workers: Map<string, ToolUsingAgent>;
  private workerSpecs: WorkerSpec[];

  constructor(workers: { spec: WorkerSpec; agent: ToolUsingAgent }[]) {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.workers = new Map(workers.map((w) => [w.spec.name, w.agent]));
    this.workerSpecs = workers.map((w) => w.spec);
  }

  async execute(task: string): Promise<SupervisorResult> {
    const subtasks = await this.plan(task);
    const results = await this.executeSubtasks(subtasks);
    const finalAnswer = await this.synthesize(task, results);

    return {
      finalAnswer,
      subtasks: results,
      workerContributions: Object.fromEntries(
        results.map((s) => [s.assignedTo, s.result ?? s.error ?? 'no result'])
      ),
    };
  }

  private async plan(task: string): Promise<Subtask[]> {
    const workerDescriptions = this.workerSpecs
      .map((w) => `- ${w.name} (${w.role}): ${w.description}`)
      .join('\n');

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a supervisor agent. Decompose the task into subtasks and assign each to the most appropriate worker.

Available workers:
${workerDescriptions}

Return a JSON array of subtasks:
{
  "subtasks": [
    { "id": "1", "description": "what to do", "assignedTo": "worker_name" }
  ]
}`,
        },
        { role: 'user', content: task },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    });

    const parsed = JSON.parse(response.choices[0]?.message?.content ?? '{}');
    return (parsed.subtasks ?? []).map(
      (s: { id: string; description: string; assignedTo: string }) => ({
        ...s,
        status: 'pending' as const,
      })
    );
  }

  private async executeSubtasks(subtasks: Subtask[]): Promise<Subtask[]> {
    const results: Subtask[] = [];

    for (const subtask of subtasks) {
      subtask.status = 'running';
      const worker = this.workers.get(subtask.assignedTo);

      if (!worker) {
        subtask.status = 'failed';
        subtask.error = `Worker "${subtask.assignedTo}" not found`;
        results.push(subtask);
        continue;
      }

      try {
        const result = await worker.run(subtask.description);
        subtask.status = 'completed';
        subtask.result = result;
      } catch (error) {
        subtask.status = 'failed';
        subtask.error = (error as Error).message;

        try {
          const retry = await worker.run(subtask.description);
          subtask.status = 'completed';
          subtask.result = retry;
          subtask.error = undefined;
        } catch {
          subtask.error += ' [ESCALATED: requires human intervention]';
        }
      }

      results.push(subtask);
    }

    return results;
  }

  private async synthesize(
    task: string,
    subtasks: Subtask[]
  ): Promise<string> {
    const completed = subtasks.filter((s) => s.status === 'completed');
    const failed = subtasks.filter((s) => s.status === 'failed');

    const resultsSummary = completed
      .map((s) => `## ${s.assignedTo}: ${s.description}\n${s.result}`)
      .join('\n\n');

    const failuresNote =
      failed.length > 0
        ? `\n\nNote: The following subtasks failed:\n${failed.map((s) => `- ${s.description} (${s.assignedTo}): ${s.error}`).join('\n')}`
        : '';

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content:
            'Synthesize the worker results into a cohesive final answer. Resolve any contradictions by favoring results from more specialized workers.',
        },
        {
          role: 'user',
          content: `Task: ${task}\n\nWorker Results:\n${resultsSummary}${failuresNote}\n\nProvide a comprehensive final answer.`,
        },
      ],
      temperature: 0.2,
    });

    return response.choices[0]?.message?.content ?? '';
  }
}
```

### Using the Supervisor

```typescript
const registry = new ToolRegistry();

const researchAgent = new ToolUsingAgent(registry, 'researcher');
const analysisAgent = new ToolUsingAgent(registry, 'analyst');
const writingAgent = new ToolUsingAgent(registry, 'writer');

const supervisor = new SupervisorAgent([
  {
    spec: {
      name: 'researcher',
      role: 'researcher',
      description: 'Searches the web and internal docs for information',
      tools: ['web_search', 'read_document'],
    },
    agent: researchAgent,
  },
  {
    spec: {
      name: 'analyst',
      role: 'analyst',
      description: 'Queries databases and analyzes data',
      tools: ['query_database', 'export_csv'],
    },
    agent: analysisAgent,
  },
  {
    spec: {
      name: 'writer',
      role: 'writer',
      description: 'Formats content and generates reports',
      tools: ['format_text'],
    },
    agent: writingAgent,
  },
]);

const result = await supervisor.execute(
  'Research the top 3 competitors in the project management space, analyze their pricing, and write a comparison report.'
);

console.log(result.finalAnswer);
```

### Supervisor Prompt

```
Build a supervisor agent that coordinates specialized workers. The supervisor must:

1. Decompose complex tasks into subtasks using LLM reasoning
2. Assign each subtask to the correct worker based on their capabilities
3. Execute subtasks and handle worker failures with retry logic
4. Escalate to a human after repeated failures
5. Synthesize worker results into a cohesive final answer
6. Resolve contradictions between worker outputs

Use TypeScript with the OpenAI SDK.
```

---

## 16.6 Agent Handoffs

Sometimes one agent needs to pass control to another mid-task. This is different from the supervisor pattern — handoffs are peer-to-peer transfers of responsibility.

### Why Handoffs?

- **Scope boundary**: A customer support agent realizes the issue is a billing problem and hands off to the billing agent
- **Expertise escalation**: A junior agent encounters something it can't handle and escalates to a senior agent
- **Context completion**: An analysis agent finishes its part and hands the results to a visualization agent

### Handoff Protocol

A handoff requires three things:

1. **Context serialization**: A summary of what has been done, what was found, and what remains
2. **Intent signal**: Why this handoff is happening and what the receiving agent should do
3. **Result callback**: Where the receiving agent should send results when done

```typescript
interface HandoffContext {
  fromAgent: string;
  toAgent: string;
  conversationId: string;
  taskSummary: string;
  findings: Record<string, unknown>;
  remainingWork: string[];
  priority: 'low' | 'normal' | 'high' | 'critical';
}

interface HandoffResult {
  success: boolean;
  agentResponse: string;
  newFindings: Record<string, unknown>;
  requiresEscalation: boolean;
  escalationReason?: string;
}

class HandoffManager {
  async handoff(context: HandoffContext): Promise<HandoffResult> {
    console.log(`[Handoff] ${context.fromAgent} → ${context.toAgent}: ${context.taskSummary}`);
    await this.logHandoff(context);
    return {
      success: true,
      agentResponse: '',
      newFindings: {},
      requiresEscalation: false,
    };
  }

  private async logHandoff(context: HandoffContext): Promise<void> {
    console.log(
      JSON.stringify({
        event: 'agent_handoff',
        timestamp: new Date().toISOString(),
        ...context,
      })
    );
  }
}
```

### Implementing Handoff in an Agent

```typescript
interface HandoffCapableAgentConfig {
  name: string;
  role: string;
  openai: OpenAI;
  registry: ToolRegistry;
  handoffManager: HandoffManager;
  escalationThreshold: number;
}

class HandoffCapableAgent {
  private config: HandoffCapableAgentConfig;
  private failureCount = 0;

  constructor(config: HandoffCapableAgentConfig) {
    this.config = config;
  }

  async processTask(task: string, context?: HandoffContext): Promise<string> {
    const systemPrompt = `You are ${this.config.name}, a ${this.config.role} agent.
You have access to tools via function calling.

If the task is outside your expertise, you may request a handoff by calling the request_handoff tool.
If you fail 3 times, you MUST escalate.`;

    const tools: OpenAI.ChatCompletionTool[] = [
      ...this.config.registry.toOpenAITools(this.config.role),
      {
        type: 'function',
        function: {
          name: 'request_handoff',
          description:
            'Request a handoff to another agent when the task is outside your expertise',
          parameters: {
            type: 'object',
            properties: {
              targetAgent: {
                type: 'string',
                description: 'Name of the agent to hand off to',
                enum: [
                  'billing_agent',
                  'technical_support',
                  'senior_reviewer',
                  'human_support',
                ],
              },
              reason: { type: 'string', description: 'Why this handoff is needed' },
              contextSummary: {
                type: 'string',
                description: 'Summary of work done so far',
              },
            },
            required: ['targetAgent', 'reason', 'contextSummary'],
          },
        },
      },
    ];

    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
    ];

    if (context) {
      messages.push({
        role: 'system',
        content: `[Handoff Context] Received from ${context.fromAgent}.
Task so far: ${context.taskSummary}
Findings: ${JSON.stringify(context.findings)}
Remaining: ${context.remainingWork.join(', ')}`,
      });
    }

    messages.push({ role: 'user', content: task });

    try {
      const response = await this.config.openai.chat.completions.create({
        model: 'gpt-4o',
        messages,
        tools,
        tool_choice: 'auto',
      });

      const message = response.choices[0].message;
      const handoffCall = message.tool_calls?.find(
        (tc) => tc.function.name === 'request_handoff'
      );

      if (handoffCall) {
        const handoffArgs = JSON.parse(handoffCall.function.arguments);
        return this.executeHandoff(handoffArgs);
      }

      this.failureCount = 0;
      return message.content ?? '';
    } catch (error) {
      this.failureCount++;
      if (this.failureCount >= this.config.escalationThreshold) {
        return this.escalateToHuman(task, (error as Error).message);
      }
      throw error;
    }
  }

  private async executeHandoff(args: {
    targetAgent: string;
    reason: string;
    contextSummary: string;
  }): Promise<string> {
    const handoffContext: HandoffContext = {
      fromAgent: this.config.name,
      toAgent: args.targetAgent,
      conversationId: crypto.randomUUID(),
      taskSummary: args.contextSummary,
      findings: {},
      remainingWork: [args.reason],
      priority: 'normal',
    };

    const result = await this.config.handoffManager.handoff(handoffContext);

    if (result.requiresEscalation) {
      return this.escalateToHuman(args.contextSummary, result.escalationReason ?? 'Agent escalated');
    }

    return `Task transferred to ${args.targetAgent}. Reason: ${args.reason}`;
  }

  private escalateToHuman(task: string, reason: string): string {
    console.error(`[ESCALATION] ${this.config.name} escalating: ${reason}`);
    return `⚠️ This task requires human intervention.

Task: ${task}
Reason: ${reason}
Escalated from: ${this.config.name}

A human operator has been notified.
`;
  }
}
```

### Handoff Prompt

```
Implement an agent handoff protocol for a multi-agent system. Include:

1. A HandoffContext interface with agent identity, task summary, and findings
2. A HandoffManager that logs and routes handoffs
3. A request_handoff tool that agents can call to transfer control
4. Escalation logic: junior → senior → human after N failures
5. Context serialization so the receiving agent knows what happened

Use TypeScript with OpenAI function calling.
```

---

## 16.7 Agent Memory & State

Agents in a multi-agent system need memory to function effectively. Unlike single-agent systems where memory is just conversation history, multi-agent memory has several dimensions.

### Types of Memory

| Memory Type | Storage | Scope | Example |
|-------------|---------|-------|---------|
| **Short-term** | In-memory (array) | Current conversation | Message history for a task |
| **Working** | In-memory object | Current task | Subtask progress, partial results |
| **Long-term** | Vector store / DB | Across sessions | User preferences, past decisions |
| **Shared** | Shared DB / Pub/Sub | All agents | Global state, task board |
| **Private** | Agent-local | Single agent | Personal notes, intermediate reasoning |

### Memory System Implementation

```typescript
interface MemoryEntry {
  id: string;
  agentId: string;
  type: 'conversation' | 'working' | 'long_term' | 'shared';
  key: string;
  value: unknown;
  timestamp: Date;
  ttl?: number;
}

class AgentMemory {
  private shortTerm: Map<string, MemoryEntry[]> = new Map();
  private working: Map<string, Map<string, unknown>> = new Map();
  private longTermStore: VectorStore;

  constructor(longTermStore: VectorStore) {
    this.longTermStore = longTermStore;
  }

  addToConversation(agentId: string, role: string, content: string): void {
    const key = `conv:${agentId}`;
    if (!this.shortTerm.has(key)) {
      this.shortTerm.set(key, []);
    }
    this.shortTerm.get(key)!.push({
      id: crypto.randomUUID(),
      agentId,
      type: 'conversation',
      key: role,
      value: content,
      timestamp: new Date(),
    });
  }

  getConversation(agentId: string, limit = 50): MemoryEntry[] {
    const key = `conv:${agentId}`;
    const entries = this.shortTerm.get(key) ?? [];
    return entries.slice(-limit);
  }

  setWorkingState(agentId: string, key: string, value: unknown): void {
    if (!this.working.has(agentId)) {
      this.working.set(agentId, new Map());
    }
    this.working.get(agentId)!.set(key, value);
  }

  getWorkingState(agentId: string, key: string): unknown | undefined {
    return this.working.get(agentId)?.get(key);
  }

  clearWorkingState(agentId: string): void {
    this.working.delete(agentId);
  }

  async remember(agentId: string, key: string, value: string): Promise<void> {
    await this.longTermStore.store(`${agentId}:${key}`, value, {
      agentId,
      key,
      type: 'long_term',
    });
  }

  async recall(agentId: string, query: string): Promise<string[]> {
    const results = await this.longTermStore.similaritySearch(query, 5, {
      agentId,
    });
    return results.map((r) => r.content);
  }

  private sharedMemory: Map<string, unknown> = new Map();

  setShared(key: string, value: unknown): void {
    this.sharedMemory.set(key, value);
  }

  getShared(key: string): unknown | undefined {
    return this.sharedMemory.get(key);
  }

  cleanup(): void {
    const now = Date.now();
    for (const [key, entries] of this.shortTerm.entries()) {
      const filtered = entries.filter((e) => {
        if (!e.ttl) return true;
        return now - e.timestamp.getTime() < e.ttl * 1000;
      });
      if (filtered.length === 0) {
        this.shortTerm.delete(key);
      } else {
        this.shortTerm.set(key, filtered);
      }
    }
  }
}
```

### State Persistence and Recovery

If an agent crashes mid-task, its working state is lost. Implement checkpointing to enable recovery:

```typescript
interface Checkpoint {
  taskId: string;
  agentId: string;
  completedSteps: string[];
  partialResults: Record<string, unknown>;
  timestamp: Date;
}

class CheckpointManager {
  private db: PrismaClient;

  constructor(db: PrismaClient) {
    this.db = db;
  }

  async save(checkpoint: Checkpoint): Promise<void> {
    await this.db.checkpoint.upsert({
      where: {
        taskId_agentId: {
          taskId: checkpoint.taskId,
          agentId: checkpoint.agentId,
        },
      },
      update: {
        completedSteps: checkpoint.completedSteps,
        partialResults: checkpoint.partialResults,
        timestamp: checkpoint.timestamp,
      },
      create: checkpoint,
    });
  }

  async load(taskId: string, agentId: string): Promise<Checkpoint | null> {
    return this.db.checkpoint.findUnique({
      where: { taskId_agentId: { taskId, agentId } },
    });
  }

  async recover(taskId: string, agentId: string): Promise<Checkpoint | null> {
    const checkpoint = await this.load(taskId, agentId);
    if (!checkpoint) return null;

    console.log(
      `[Recovery] Resuming task ${taskId} for ${agentId} from ${checkpoint.completedSteps.length} completed steps`
    );
    return checkpoint;
  }
}
```

### Memory Prompt

```
Design a memory system for multi-agent architectures. Include:

1. Short-term memory (conversation context per agent)
2. Working memory (task state that survives sub-task boundaries)
3. Long-term memory (vector store for cross-session recall)
4. Shared memory (global state accessible to all agents)
5. Checkpoint/recovery mechanism for fault tolerance

Implement in TypeScript with a pluggable storage backend.
```

---

## 16.8 Agent SDKs Overview

Building everything from scratch is educational but impractical for production. Three major SDKs provide battle-tested multi-agent infrastructure.

### LangGraph

LangGraph (by LangChain) models multi-agent systems as **graphs** — nodes are agents or tools, edges define the flow of control and state.

```typescript
import { StateGraph, END } from '@langchain/langgraph';
import { ChatOpenAI } from '@langchain/openai';

interface AgentState {
  messages: { role: string; content: string }[];
  nextAgent: string;
}

const model = new ChatOpenAI({ model: 'gpt-4o' });

async function researchAgent(state: AgentState) {
  const response = await model.invoke(state.messages);
  return {
    messages: [...state.messages, response],
    nextAgent: 'writer',
  };
}

async function writerAgent(state: AgentState) {
  const response = await model.invoke([
    ...state.messages,
    { role: 'system', content: 'Write a final report based on the research.' },
  ]);
  return {
    messages: [...state.messages, response],
    nextAgent: END,
  };
}

const workflow = new StateGraph<AgentState>({
  channels: { messages: [], nextAgent: '' },
})
  .addNode('researcher', researchAgent)
  .addNode('writer', writerAgent)
  .addEdge('researcher', 'writer')
  .addEdge('writer', END)
  .setEntryPoint('researcher');

const app = workflow.compile();
const result = await app.invoke({
  messages: [{ role: 'user', content: 'Research AI agents and write a summary' }],
  nextAgent: '',
});
```

**Best for**: Complex stateful workflows with dynamic routing, conditional edges, and cycles.

### CrewAI

CrewAI defines agents as **roles** in a **crew**. The framework handles task decomposition, delegation, and execution automatically.

```python
from crewai import Agent, Task, Crew

researcher = Agent(
    role='Senior Research Analyst',
    goal='Find comprehensive information on given topics',
    backstory='Expert researcher with access to web search tools',
    tools=[web_search_tool],
    verbose=True,
)

writer = Agent(
    role='Technical Writer',
    goal='Create clear, engaging content from research',
    backstory='Experienced technical writer specializing in AI topics',
    verbose=True,
)

research_task = Task(
    description='Research the latest trends in multi-agent AI systems',
    expected_output='A detailed research brief with 5 key findings',
    agent=researcher,
)

write_task = Task(
    description='Write a blog post based on the research brief',
    expected_output='A 1000-word blog post in markdown format',
    agent=writer,
)

crew = Crew(
    agents=[researcher, writer],
    tasks=[research_task, write_task],
    verbose=True,
)

result = crew.kickoff()
```

**Best for**: Content generation, research, and analysis workflows that map naturally to human team roles.

### AutoGen

AutoGen (by Microsoft) focuses on **conversational agents** that can have multi-turn discussions, call tools, and delegate tasks.

```python
import asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_ext.models import OpenAIChatCompletionClient

planner = AssistantAgent(
    name="Planner",
    model_client=OpenAIChatCompletionClient(model="gpt-4o"),
    system_message="You are a task planner. Break down complex tasks into steps.",
)

executor = AssistantAgent(
    name="Executor",
    model_client=OpenAIChatCompletionClient(model="gpt-4o-mini"),
    tools=[web_search, query_database],
    system_message="Execute the planned steps using your tools.",
)

critic = AssistantAgent(
    name="Critic",
    model_client=OpenAIChatCompletionClient(model="gpt-4o"),
    system_message="Review the executor's work for errors and completeness.",
)

async def main():
    team = RoundRobinGroupChat([planner, executor, critic])
    result = await team.run(task="Analyze our Q3 sales data and create a report")
    print(result.messages[-1].content)

asyncio.run(main())
```

**Best for**: Conversational multi-agent systems where agents discuss, debate, and refine outputs iteratively.

### SDK Comparison

| Feature | LangGraph | CrewAI | AutoGen |
|---------|-----------|--------|---------|
| Architecture | Graph-based | Role-based crew | Conversational |
| State management | Built-in graph state | Task result passing | Message history |
| Tool integration | LangChain ecosystem | Custom tools | Plugin system |
| Visual debugging | LangSmith tracing | Native dashboard | AgentChat UI |
| Python support | ✓ | ✓ | ✓ |
| TypeScript support | ✓ | Limited | Limited |
| Dynamic routing | ✓ (conditional edges) | ✗ (sequential) | ✓ (round-robin) |
| Learning curve | Steep | Moderate | Moderate |
| Best for | Complex workflows | Content teams | Collaborative agents |

### The Same Task in Each SDK

**Task**: "Research vector databases and write a comparison guide."

| SDK | Approach |
|-----|----------|
| LangGraph | Graph: researcher → writer with conditional loop for fact-checking |
| CrewAI | Crew: Researcher agent → Writer agent with shared context |
| AutoGen | Team: Planner → Executor(with tools) → Critic iteratively |

---

## 16.9 Parallel Agent Execution

One of the biggest advantages of multi-agent systems is the ability to run agents in parallel. Independent subtasks don't need to wait for each other.

### Independent vs Dependent Tasks

```
Independent (parallel):          Dependent (sequential):
  ┌── Agent A ──┐                  Agent A
  ├── Agent B ──┤──► Aggregate        │
  ├── Agent C ──┘                    Agent B
  └── Agent D ──┘                     │
                                     Agent C
```

### Fan-Out / Fan-In Pattern

Fan-out sends a task to multiple agents simultaneously. Fan-in collects and aggregates their results.

```typescript
interface FanOutTask {
  agentId: string;
  prompt: string;
  priority?: number;
}

interface FanInResult {
  agentId: string;
  result: string;
  latency: number;
  error?: string;
}

class ParallelExecutor {
  private agents: Map<string, ToolUsingAgent>;

  constructor(agents: Map<string, ToolUsingAgent>) {
    this.agents = agents;
  }

  async fanOutFanIn(tasks: FanOutTask[]): Promise<{
    results: FanInResult[];
    aggregated: string;
  }> {
    const startTime = Date.now();
    const promises = tasks.map(async (task) => {
      const agent = this.agents.get(task.agentId);
      if (!agent) {
        return {
          agentId: task.agentId,
          result: '',
          latency: 0,
          error: `Agent "${task.agentId}" not found`,
        } as FanInResult;
      }

      const taskStart = Date.now();
      try {
        const result = await agent.run(task.prompt);
        return {
          agentId: task.agentId,
          result,
          latency: Date.now() - taskStart,
        } as FanInResult;
      } catch (error) {
        return {
          agentId: task.agentId,
          result: '',
          latency: Date.now() - taskStart,
          error: (error as Error).message,
        } as FanInResult;
      }
    });

    const results = await Promise.all(promises);
    const totalTime = Date.now() - startTime;

    const aggregated = await this.aggregate(results);

    console.log(`[Parallel] ${tasks.length} tasks in ${totalTime}ms
  Fastest: ${Math.min(...results.map((r) => r.latency))}ms
  Slowest: ${Math.max(...results.map((r) => r.latency))}ms
  Failures: ${results.filter((r) => r.error).length}`);

    return { results, aggregated };
  }

  private async aggregate(results: FanInResult[]): Promise<string> {
    const successful = results.filter((r) => !r.error);
    if (successful.length === 0) return 'All agents failed.';

    const formatForAggregation = successful
      .map((r, i) => `[Agent ${r.agentId}] (took ${r.latency}ms)\n${r.result}`)
      .join('\n\n---\n\n');

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content:
            'Combine the following parallel agent results into a cohesive, well-structured output. Remove duplicates and resolve contradictions.',
        },
        { role: 'user', content: formatForAggregation },
      ],
      temperature: 0.2,
    });

    return response.choices[0]?.message?.content ?? '';
  }
}
```

### Example: Parallel Web Research

```typescript
async function parallelResearch(topic: string) {
  const registry = new ToolRegistry();
  const agents = new Map<string, ToolUsingAgent>();

  for (const focus of ['overview', 'pros_cons', 'pricing', 'alternatives']) {
    const agent = new ToolUsingAgent(registry, 'researcher');
    agents.set(focus, agent);
  }

  const executor = new ParallelExecutor(agents);

  const tasks: FanOutTask[] = [
    { agentId: 'overview', prompt: `Research ${topic}: what is it and how does it work? Provide a 2-paragraph overview.` },
    { agentId: 'pros_cons', prompt: `Research ${topic}: what are the main advantages and disadvantages? List at least 5 of each.` },
    { agentId: 'pricing', prompt: `Research ${topic}: what are the pricing tiers and plans? Include enterprise pricing if available.` },
    { agentId: 'alternatives', prompt: `Research ${topic}: what are the top 3 alternatives and how do they compare?` },
  ];

  const { results, aggregated } = await executor.fanOutFanIn(tasks);

  return {
    summary: aggregated,
    details: results.map((r) => ({
      agent: r.agentId,
      content: r.result,
      latency: r.latency,
      error: r.error,
    })),
    performance: {
      totalTime: Math.max(...results.map((r) => r.latency)),
      slowestAgent: results.reduce((a, b) => (a.latency > b.latency ? a : b)).agentId,
      failedAgents: results.filter((r) => r.error).map((r) => r.agentId),
    },
  };
}
```

### Parallel Execution Prompt

```
Implement a fan-out/fan-in pattern for parallel agent execution. The system should:

1. Accept multiple independent tasks targeting different agents
2. Execute all tasks concurrently using Promise.all
3. Track per-agent latency and error rates
4. Aggregate results into a single coherent output using an LLM
5. Report performance metrics (total time, slowest agent, failures)

Use TypeScript with the OpenAI SDK.
```

---

## 16.10 Production Considerations

Multi-agent systems in production require more than just correct logic. They need observability, reliability, cost control, and testability.

### Observability: Trace Per Agent

Each agent should emit OpenTelemetry spans for every step:

```typescript
import { trace, Span, SpanStatusCode } from '@opentelemetry/api';

const tracer = trace.getTracer('multi-agent-system');

class ObservableAgent {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  async runWithTrace(task: string): Promise<string> {
    return tracer.startActiveSpan(
      `agent.${this.name}.run`,
      { attributes: { task_length: task.length } },
      async (span: Span) => {
        try {
          const result = await this.run(task);
          span.setStatus({ code: SpanStatusCode.OK });
          span.setAttribute('result_length', result.length);
          return result;
        } catch (error) {
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: (error as Error).message,
          });
          throw error;
        } finally {
          span.end();
        }
      }
    );
  }

  private async run(task: string): Promise<string> {
    return 'result';
  }
}
```

### Span Per Tool Call

```typescript
class ObservableToolRegistry extends ToolRegistry {
  async callTool(
    name: string,
    args: Record<string, unknown>,
    role: string
  ): Promise<unknown> {
    return tracer.startActiveSpan(
      `tool.${name}`,
      { attributes: { role, args: JSON.stringify(args).slice(0, 200) } },
      async (span: Span) => {
        try {
          const result = await super.callTool(name, args, role);
          span.setStatus({ code: SpanStatusCode.OK });
          return result;
        } catch (error) {
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: (error as Error).message,
          });
          throw error;
        } finally {
          span.end();
        }
      }
    );
  }
}
```

### Timeouts and Retry Policies

```typescript
interface AgentPolicy {
  timeout: number;
  maxRetries: number;
  backoffMs: number;
  retryableErrors: string[];
}

const defaultPolicy: AgentPolicy = {
  timeout: 30000,
  maxRetries: 2,
  backoffMs: 1000,
  retryableErrors: ['rate_limit', 'timeout', '500', '503'],
};

async function executeWithPolicy<T>(
  fn: () => Promise<T>,
  policy: AgentPolicy = defaultPolicy
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= policy.maxRetries; attempt++) {
    try {
      const result = await Promise.race([
        fn(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), policy.timeout)
        ),
      ]);
      return result;
    } catch (error) {
      lastError = error as Error;

      const shouldRetry = policy.retryableErrors.some((pattern) =>
        lastError!.message.toLowerCase().includes(pattern.toLowerCase())
      );

      if (!shouldRetry || attempt >= policy.maxRetries) break;

      const delay = policy.backoffMs * Math.pow(2, attempt);
      console.warn(
        `[Retry] attempt ${attempt + 1}/${policy.maxRetries} failed, retrying in ${delay}ms`
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}
```

### Rate Limiting Across Agents

```typescript
class MultiAgentRateLimiter {
  private globalRPM: number;
  private perAgentRPM: Map<string, number>;
  private tokenBuckets: Map<string, { tokens: number; lastRefill: number }>;

  constructor(globalRPM: number, perAgentRPM: Map<string, number>) {
    this.globalRPM = globalRPM;
    this.perAgentRPM = perAgentRPM;
    this.tokenBuckets = new Map();
  }

  async acquire(agentId: string): Promise<void> {
    await this.acquirePerAgent(agentId);
    await this.acquireGlobal();
  }

  private async acquirePerAgent(agentId: string): Promise<void> {
    const rpm = this.perAgentRPM.get(agentId) ?? 60;
    await this.waitForToken(`agent:${agentId}`, rpm);
  }

  private async acquireGlobal(): Promise<void> {
    await this.waitForToken('global', this.globalRPM);
  }

  private async waitForToken(bucketKey: string, rpm: number): Promise<void> {
    while (true) {
      const now = Date.now();
      let bucket = this.tokenBuckets.get(bucketKey);

      if (!bucket) {
        bucket = { tokens: rpm, lastRefill: now };
        this.tokenBuckets.set(bucketKey, bucket);
      }

      const elapsed = (now - bucket.lastRefill) / 1000;
      bucket.tokens = Math.min(rpm, bucket.tokens + elapsed * (rpm / 60));
      bucket.lastRefill = now;

      if (bucket.tokens >= 1) {
        bucket.tokens -= 1;
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}
```

### Cost Tracking Per Agent

```typescript
interface CostRecord {
  agentId: string;
  taskId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  timestamp: Date;
}

class CostTracker {
  private records: CostRecord[] = [];
  private readonly rates: Record<string, { input: number; output: number }> = {
    'gpt-4o': { input: 2.5 / 1_000_000, output: 10.0 / 1_000_000 },
    'gpt-4o-mini': { input: 0.15 / 1_000_000, output: 0.6 / 1_000_000 },
    'claude-3-5-sonnet': { input: 3.0 / 1_000_000, output: 15.0 / 1_000_000 },
  };

  recordCall(record: Omit<CostRecord, 'cost'>): void {
    const rates = this.rates[record.model];
    const cost = rates
      ? record.inputTokens * rates.input + record.outputTokens * rates.output
      : 0;

    this.records.push({ ...record, cost, timestamp: new Date() });
  }

  getAgentCost(agentId: string): number {
    return this.records
      .filter((r) => r.agentId === agentId)
      .reduce((sum, r) => sum + r.cost, 0);
  }

  getSessionCost(): number {
    return this.records.reduce((sum, r) => sum + r.cost, 0);
  }

  getCostBreakdown(): Record<string, number> {
    const breakdown: Record<string, number> = {};
    for (const r of this.records) {
      breakdown[r.agentId] = (breakdown[r.agentId] ?? 0) + r.cost;
    }
    return breakdown;
  }
}
```

### Testing Multi-Agent Systems

Testing multi-agent systems requires more than unit tests. You need to verify:

1. **Agent isolation**: Each agent produces correct output for its domain
2. **Handoff correctness**: Context is properly serialized and deserialized
3. **Supervisor decomposition**: The supervisor correctly breaks down tasks
4. **Conflict resolution**: The system handles contradictory agent outputs
5. **Failure recovery**: The system gracefully handles agent crashes

```typescript
describe('Multi-Agent System', () => {
  describe('Agent Isolation', () => {
    it('research agent returns relevant documents', async () => {
      const agent = new RetrievalAgent(mockVectorStore);
      const docs = await agent.retrieve('What is RAG?');
      expect(docs.length).toBeGreaterThan(0);
      expect(docs[0].relevanceScore).toBeGreaterThan(0.65);
    });
  });

  describe('Handoff', () => {
    it('serializes and deserializes context correctly', () => {
      const context: HandoffContext = {
        fromAgent: 'support',
        toAgent: 'billing',
        conversationId: '123',
        taskSummary: 'User has billing issue',
        findings: { userId: '456' },
        remainingWork: ['Refund'],
        priority: 'high',
      };

      const serialized = JSON.stringify(context);
      const deserialized = JSON.parse(serialized);

      expect(deserialized.fromAgent).toBe('support');
      expect(deserialized.findings.userId).toBe('456');
    });
  });

  describe('Supervisor', () => {
    it('decomposes task into subtasks', async () => {
      const supervisor = new SupervisorAgent(mockWorkers);
      const result = await supervisor.execute(
        'Research and write report on AI'
      );
      expect(result.subtasks.length).toBeGreaterThan(0);
      expect(result.finalAnswer).toBeTruthy();
    });

    it('handles worker failures gracefully', async () => {
      const failingWorker = new FailingAgent();
      const supervisor = new SupervisorAgent([
        {
          spec: { name: 'bad', role: 'test', description: '', tools: [] },
          agent: failingWorker,
        },
      ]);
      const result = await supervisor.execute('Do something');
      expect(result.subtasks[0].status).toBe('failed');
      expect(result.subtasks[0].error).toContain('ESCALATED');
    });
  });

  describe('Parallel Execution', () => {
    it('runs tasks concurrently', async () => {
      const executor = new ParallelExecutor(mockAgents);
      const tasks = [
        { agentId: 'a', prompt: 'task1' },
        { agentId: 'b', prompt: 'task2' },
      ];
      const { results } = await executor.fanOutFanIn(tasks);
      expect(results).toHaveLength(2);
    });
  });
});
```

---

## 🎯 Chapter 16 Exercises

### Exercise 1: Design a Multi-Agent System (30 min)

Architect a multi-agent system for automated PR review. Define:

- The supervisor agent's decomposition strategy
- Worker agent roles (e.g., style reviewer, logic reviewer, security reviewer)
- Handoff protocol for when a reviewer finds a critical issue
- Tool registry with tools like: read_file, run_linter, check_security
- Draw a Mermaid diagram of your architecture

### Exercise 2: Implement Agentic RAG (45 min)

Build a two-agent RAG system:

1. **Retrieval agent**: Takes a user question, refines it, searches a vector store with hybrid search, filters by relevance > 0.7
2. **Synthesis agent**: Takes the retrieved documents, generates an answer with citations, scores confidence
3. **Orchestrator**: Calls retrieval first, passes to synthesis, loops if synthesis requests more context

Use pgvector for storage and OpenAI for embeddings/generation.

### Exercise 3: Build a Supervisor Agent (45 min)

Create a supervisor that coordinates three specialist workers:

- **Researcher**: Searches web for current information
- **Analyst**: Queries a database (use a mock) and computes statistics
- **Writer**: Formats the final response in markdown

The supervisor should:
1. Accept a complex query (e.g., "Compare Q2 and Q3 sales and write a report")
2. Decompose into subtasks
3. Assign to appropriate workers
4. Handle worker failures with retry
5. Synthesize into a final response

### Exercise 4: Add Observability (20 min)

Instrument your multi-agent system from Exercise 3 with:

1. An OpenTelemetry span for each agent invocation
2. A sub-span for each tool call within an agent
3. A trace attribute for agent role and task ID
4. Error recording on failed agent runs
5. Export traces to console (stdout) for debugging

```typescript
const traces = await collectTraces(consoleOutput);
expect(traces).toContain('agent.researcher.run');
expect(traces).toContain('tool.web_search');
```

---

## 📚 Chapter 16 Prompt Library

### Multi-Agent Architecture Design

```
Design a multi-agent architecture for [INSERT TASK]. Include:

1. A supervisor agent that decomposes the task
2. At least 3 specialized worker agents
3. A tool registry with role-based permissions
4. A handoff protocol for escalation
5. A Mermaid diagram of the architecture

Explain why you chose each pattern.
```

### Agent Role Definition

```
Define an agent role for a [INSERT ROLE NAME] agent. Include:

- System prompt with persona and constraints
- Allowed tools from the registry
- Memory configuration (short-term, long-term, shared)
- Failure policy (retries, escalation)
- Success criteria for the agent
```

### Tool-Use Schema

```
Create a tool definition for [INSERT FUNCTION]. Include:

1. Tool name and description
2. JSON Schema parameters with types, descriptions, and enums
3. Permission requirements (which roles can use it)
4. Input validation logic
5. Error handling strategy
```

### Supervisor Delegation

```
Build a supervisor prompt that decomposes [INSERT TASK] into subtasks.

The supervisor should:
1. Analyze the task complexity
2. Identify required expertise domains
3. Create dependency-aware subtasks
4. Assign each subtask to the appropriate worker
5. Define success criteria for each subtask
```

---

## ✅ Chapter 16 Completion Checklist

- [ ] Can explain at least 3 multi-agent architecture patterns (supervisor, pipeline, debate, RAG, mesh)
- [ ] Implemented agentic RAG with separate retrieval and synthesis agents
- [ ] Built a tool registry and connected agents to at least 2 tools
- [ ] Implemented a supervisor agent pattern with task decomposition
- [ ] Added agent handoff with escalation to human
- [ ] Implemented parallel (fan-out/fan-in) agent execution
- [ ] Added observability traces for multi-agent spans
- [ ] Compared at least 2 different agent SDKs (LangGraph, CrewAI, AutoGen)
- [ ] Implemented state persistence and recovery
- [ ] Added per-agent cost tracking

```bash
# Verify: agentic RAG
grep -r "class RetrievalAgent\|class SynthesisAgent" src/

# Verify: tool registry
grep -r "class ToolRegistry\|register(" src/

# Verify: supervisor
grep -r "class SupervisorAgent\|class ParallelExecutor" src/

# Verify: observability
grep -r "OpenTelemetry\|startActiveSpan\|tracer" src/
```

---

## 🔗 Next Chapter

**Chapter 17: Debugging & Troubleshooting** — Systematic techniques for finding and fixing bugs in your AI-assisted applications. Learn to debug multi-agent systems, trace issues across agent boundaries, and build robust error handling for production AI workflows.

---

*"The best way to solve complex problems is to decompose them into smaller problems, specialized teams, and clear communication protocols — whether those teams are human or AI."*
