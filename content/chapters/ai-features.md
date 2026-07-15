---
title: Adding AI Features to Your App
subtitle: LLMs, Embeddings, RAG, and Function Calling
description: Integrate AI capabilities into your applications. Call LLM APIs, generate embeddings, build RAG pipelines, and use function calling for structured outputs. Learn prompt engineering for production, cost management, and fallback strategies.
estimatedTime: "3-4 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-6 completed
  - Backend API running
  - API key from OpenAI or Anthropic
learningObjectives:
  - Call OpenAI / Anthropic APIs from your backend
  - Generate and store embeddings with pgvector
  - Build a Retrieval-Augmented Generation (RAG) pipeline
  - Implement function calling for structured AI responses
  - Manage token usage, rate limits, and costs
  - Add fallback logic for AI service outages
keyConcepts:
  - LLM API Integration
  - Embeddings & Vector Search
  - Retrieval-Augmented Generation (RAG)
  - Function Calling / Tool Use
  - Prompt Engineering for Production
  - Token Budget & Cost Management
  - Fallback & Degradation Strategies
---

# Chapter 17: Adding AI Features to Your App

## LLMs, Embeddings, RAG, and Function Calling

---

### Learning Objectives

By the end of this chapter, you will be able to:
- Call OpenAI / Anthropic APIs from your backend
- Generate and store embeddings with pgvector
- Build a Retrieval-Augmented Generation (RAG) pipeline
- Implement function calling for structured AI responses
- Manage token usage, rate limits, and costs
- Add fallback logic for AI service outages

---

### Time Estimate: 3-4 hours

### Prerequisites
- Chapters 1-6 completed
- A working backend API (FastAPI or Node.js)
- An API key from OpenAI or Anthropic
- PostgreSQL with pgvector extension (Docker)

---

## 13.1 Why Add AI to Your App?

Your application is already built. Users can sign up, create data, and interact with your interface. But **AI transforms static data into dynamic intelligence**.

Real examples of AI features:
- **Semantic search**: "Find me documents about budget planning" instead of exact keyword matches
- **Content generation**: Auto-generate summaries, descriptions, or reports from user data
- **Smart assistants**: Let users ask questions about their data in natural language
- **Classification**: Automatically tag, categorize, or moderate user content
- **Recommendations**: Suggest relevant items based on content similarity

### The AI Feature Spectrum

```
Simple API call ─────► Embedding + vector search ─────► RAG pipeline ─────► Multi-agent orchestration
     │                         │                              │                          │
     └─ Chat completion        └─ Semantic similarity         └─ Context-aware Q&A       └─ Autonomous workflows
     └─ Text generation         └─ Recommendations            └─ Document analysis         └─ Complex task chains
```

In this chapter, you will progress from simple API calls to a full RAG pipeline.

---

## 13.2 LLM API Basics

Before building features, understand how to talk to an LLM.

### Anatomy of an LLM Call

```
User Prompt ──► System Prompt ──► LLM API ──► Response
                      │                           │
                      └─ Instructions              └─ Structured or unstructured
                         for behavior                 text output
```

### System vs User Messages

- **System message**: Sets the AI's behavior, constraints, and persona
- **User message**: The actual query or task from the user
- **Assistant message**: Previous AI responses (for conversation history)

### OpenAI SDK Example (TypeScript)

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function summarizeContent(text: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini', // Fast, cheap model
    messages: [
      {
        role: 'system',
        content: 'You are a helpful assistant that summarizes content concisely.',
      },
      {
        role: 'user',
        content: `Summarize the following in 2-3 sentences:\n\n${text}`,
      },
    ],
    max_tokens: 200,
    temperature: 0.3, // Lower = more deterministic
  });

  return response.choices[0]?.message?.content ?? '';
}
```

### Anthropic SDK Example (TypeScript)

```typescript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function summarizeContent(text: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-3-5-haiku-latest',
    max_tokens: 200,
    system: 'You are a helpful assistant that summarizes content concisely.',
    messages: [
      {
        role: 'user',
        content: `Summarize the following in 2-3 sentences:\n\n${text}`,
      },
    ],
  });

  return response.content[0]?.text ?? '';
}
```

### Key Parameters

| Parameter | What It Controls | Typical Range |
|-----------|-----------------|---------------|
| `temperature` | Randomness / creativity | 0.0 - 0.7 (production) |
| `max_tokens` | Maximum response length | 100 - 4096 |
| `top_p` | Nucleus sampling alternative | 0.9 - 1.0 |
| `frequency_penalty` | Reduce repetition | 0.0 - 0.5 |
| `presence_penalty` | Encourage new topics | 0.0 - 0.5 |

### Prompting Your AI Agent

Give your AI agent this prompt to generate API calls:

```
You are an expert at integrating LLM APIs. Generate a function that:

1. Takes a user query string as input
2. Calls [OpenAI / Anthropic] API with appropriate system prompt
3. Returns the structured response

Use environment variables for the API key.
Add error handling for:
- Network timeouts
- Rate limiting (429 status)
- Invalid API keys (401 status)
```

---

## 13.3 Token Management & Cost Control

LLM APIs charge per token (roughly 4 characters or 0.75 words). Costs add up fast in production.

### Estimating Costs

| Model | Input (per 1M tokens) | Output (per 1M tokens) |
|-------|----------------------|-----------------------|
| GPT-4o-mini | $0.15 | $0.60 |
| GPT-4o | $2.50 | $10.00 |
| Claude 3.5 Haiku | $0.80 | $4.00 |
| Claude 3.5 Sonnet | $3.00 | $15.00 |

### Cost Control Strategies

```typescript
class TokenBudget {
  private dailyBudget: number;
  private dailyUsage: number = 0;
  private cache: Map<string, string> = new Map();

  constructor(dailyBudgetUSD: number) {
    this.dailyBudget = dailyBudgetUSD;
  }

  canMakeRequest(estimatedTokens: number): boolean {
    const estimatedCost = estimatedTokens * (0.00015 / 1_000_000); // GPT-4o-mini input rate
    return this.dailyUsage + estimatedCost <= this.dailyBudget;
  }

  recordUsage(tokens: number): void {
    this.dailyUsage += tokens * (0.00015 / 1_000_000);
  }

  getCached(key: string): string | undefined {
    return this.cache.get(key);
  }

  setCache(key: string, value: string): void {
    this.cache.set(key, value);
  }
}
```

### Production Safeguards

```typescript
async function callWithSafeguards(prompt: string): Promise<string> {
  // 1. Cache check
  const cacheKey = hashPrompt(prompt);
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  // 2. Budget check
  if (!budget.canMakeRequest(estimateTokens(prompt))) {
    throw new Error('Daily AI budget exceeded');
  }

  // 3. Rate limiting
  await rateLimiter.wait();

  // 4. Actual call with timeout
  const response = await Promise.race([
    openai.chat.completions.create({ ... }),
    timeout(30000), // 30 second timeout
  ]);

  // 5. Cost tracking
  budget.recordUsage(response.usage?.total_tokens ?? 0);

  // 6. Cache result
  cache.set(cacheKey, responseContent);

  return responseContent;
}
```

### Prompting Your AI Agent

```
Generate a production-ready wrapper for an LLM API call that includes:

1. Response caching with TTL
2. Token budget tracking (daily limit in USD)
3. Rate limiting (configurable RPM)
4. Request timeout
5. Retry logic with exponential backoff for 429 and 5xx errors
6. Cost logging to stdout

Use TypeScript and the OpenAI SDK.
```

---

## 13.4 Embeddings & Vector Search

Embeddings convert text into a vector (array of numbers) that captures semantic meaning. Similar texts have similar vectors.

### How Embeddings Work

```
"The cat sat on the mat"
         │
         ▼
┌─────────────────────────────────────────────┐
│ Embedding Model (text-embedding-3-small)      │
└─────────────────────────────────────────────┘
         │
         ▼
[0.023, -0.045, 0.112, ..., 0.008]  ← 1536 dimensions
```

Similar sentences have vectors close together in this 1536-dimensional space. We measure distance using cosine similarity or inner product.

### Setting Up pgvector

```bash
# Add pgvector to your docker-compose.yml
services:
  db:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: myapp
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

### Prisma Schema with Vector Support

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["pgvector"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Document {
  id        String   @id @default(cuid())
  content   String
  createdAt DateTime @default(now())
  embedding Unsupported("vector(1536)")?
}
```

### Generating and Storing Embeddings

```typescript
async function embedAndStore(text: string, documentId: string): Promise<void> {
  // 1. Generate embedding
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });

  const embedding = response.data[0].embedding;

  // 2. Store in PostgreSQL via raw query (Prisma doesn't support vector natively)
  await prisma.$executeRaw`
    UPDATE "Document"
    SET embedding = ${embedding}::vector
    WHERE id = ${documentId}
  `;
}
```

### Semantic Search Query

```typescript
async function searchSimilar(query: string, limit: number = 10) {
  // 1. Embed the query
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: query,
  });

  const queryEmbedding = response.data[0].embedding;

  // 2. Vector similarity search
  const results = await prisma.$queryRaw`
    SELECT
      id,
      content,
      1 - (embedding <=> ${queryEmbedding}::vector) AS similarity
    FROM "Document"
    WHERE embedding IS NOT NULL
    ORDER BY embedding <=> ${queryEmbedding}::vector
    LIMIT ${limit}
  `;

  return results;
}
```

### Distance Operators in pgvector

| Operator | Distance Metric | Use Case |
|----------|----------------|----------|
| `<->` | L2 (Euclidean) | Dense vectors, exact search |
| `<=>` | Cosine | Semantic similarity (most common) |
| `<#>` | Inner product | Normalized vectors |

### Prompting Your AI Agent

```
Set up semantic search for a note-taking app. Generate:

1. A Prisma model for notes with a vector(1536) embedding column
2. A function that generates embeddings for new/changed notes
3. A search endpoint that accepts a text query and returns similar notes
4. A SQL migration to add an IVFFlat index on the embedding column

Use OpenAI text-embedding-3-small, pgvector, and FastAPI or Next.js API routes.
```

---

## 13.5 Retrieval-Augmented Generation (RAG)

RAG combines semantic search with LLM generation. Instead of asking the LLM to answer from its training data, you **retrieve relevant documents first**, then feed them as context.

### Why RAG?

- **Accuracy**: Grounds answers in your actual data
- **Freshness**: Works with data created after the model's training cutoff
- **Control**: You decide which documents are used
- **Auditability**: You can show which sources were used

### RAG Pipeline Architecture

```
User Question
     │
     ▼
┌─────────────────────┐
│ Embed Query           │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│ Vector Search         │◄─────────── Document Store (pgvector)
│ (Top-K similar docs)  │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│ Build Context         │
│ "Based on these docs: │
│  [doc 1] [doc 2] ..." │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│ LLM Generation        │
│ (Answer with sources) │
└─────────┬───────────┘
          │
          ▼
    Answer + Citations
```

### Implementation

```typescript
async function ragAnswer(question: string): Promise<{
  answer: string;
  sources: { id: string; content: string; similarity: number }[];
}> {
  // Step 1: Embed the question
  const embedding = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: question,
  });

  // Step 2: Retrieve top-5 similar documents
  const docs: { id: string; content: string; similarity: number }[] = await prisma.$queryRaw`
    SELECT
      id,
      content,
      1 - (embedding <=> ${embedding.data[0].embedding}::vector) AS similarity
    FROM "Document"
    WHERE embedding IS NOT NULL
      AND 1 - (embedding <=> ${embedding.data[0].embedding}::vector) > 0.7
    ORDER BY embedding <=> ${embedding.data[0].embedding}::vector
    LIMIT 5
  `;

  if (docs.length === 0) {
    return { answer: 'I could not find relevant information to answer your question.', sources: [] };
  }

  // Step 3: Build context
  const context = docs
    .map((doc, i) => `[Source ${i + 1}]:\n${doc.content}`)
    .join('\n\n---\n\n');

  // Step 4: Generate answer
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a helpful assistant that answers questions based ONLY on the provided context.
If the context does not contain enough information, say so.
Always cite your sources as [Source 1], [Source 2], etc.

Context:
${context}`,
      },
      {
        role: 'user',
        content: question,
      },
    ],
    temperature: 0.1,
    max_tokens: 1000,
  });

  return {
    answer: response.choices[0]?.message?.content ?? '',
    sources: docs,
  };
}
```

### RAG Best Practices

| Practice | Why |
|----------|-----|
| Chunk documents appropriately | Too large = noise, too small = lost context. Aim for 500-1000 tokens per chunk |
| Include metadata | Store document title, date, source URL alongside the embedding |
| Set a similarity threshold | Don't retrieve irrelevant docs (use `> 0.7` cosine) |
| Cite sources | Users need to verify AI answers |
| Cache common questions | Avoid repeated API calls for identical queries |
| Monitor retrieval quality | Track % of queries where relevant docs were found |

### Prompting Your AI Agent

```
Build a complete RAG endpoint. Generate:

1. A POST /api/rag/ask endpoint that accepts { question: string }
2. Embed the question, search pgvector with cosine similarity
3. Build a context string from top-3 relevant documents
4. Send to GPT-4o-mini with system prompt instructing source citation
5. Return { answer: string, sources: [{ id, title, excerpt, similarity }] }
6. Add error handling if no relevant documents found
```

---

## 13.6 Function Calling for Structured Outputs

Sometimes you need the LLM to return structured data (JSON), not free text. Function calling (also called tool use) lets you define the expected output schema.

### Defining Functions/Tools

```typescript
const tools: OpenAI.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'extract_invoice',
      description: 'Extract structured data from an invoice',
      parameters: {
        type: 'object',
        properties: {
          invoice_number: { type: 'string' },
          date: { type: 'string', format: 'date' },
          vendor: { type: 'string' },
          total_amount: { type: 'number' },
          line_items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                description: { type: 'string' },
                quantity: { type: 'number' },
                unit_price: { type: 'number' },
                total: { type: 'number' },
              },
              required: ['description', 'quantity', 'unit_price', 'total'],
            },
          },
          tax_amount: { type: 'number' },
          currency: { type: 'string' },
        },
        required: ['invoice_number', 'date', 'vendor', 'total_amount', 'line_items'],
      },
    },
  },
];
```

### Calling with Function Extraction

```typescript
async function extractInvoiceFromText(text: string): Promise<InvoiceData | null> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'Extract invoice data from the provided text. If information is missing, use null.',
      },
      {
        role: 'user',
        content: text,
      },
    ],
    tools,
    tool_choice: { type: 'function', function: { name: 'extract_invoice' } },
  });

  const toolCall = response.choices[0]?.message?.tool_calls?.[0];
  if (!toolCall) return null;

  return JSON.parse(toolCall.function.arguments) as InvoiceData;
}
```

### Classification Use Case

```typescript
const classificationTools: OpenAI.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'classify_content',
      description: 'Classify user-generated content',
      parameters: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['technical', 'support', 'feedback', 'spam', 'other'],
          },
          sentiment: {
            type: 'string',
            enum: ['positive', 'neutral', 'negative'],
          },
          is_urgent: { type: 'boolean' },
          tags: {
            type: 'array',
            items: { type: 'string' },
          },
          explanation: { type: 'string' },
        },
        required: ['category', 'sentiment', 'is_urgent'],
      },
    },
  },
];
```

### When to Use Function Calling

| Use Case | Why Function Calling |
|----------|---------------------|
| Data extraction | Guaranteed structured output matching your schema |
| Classification | Enforced enum values, no free-text drift |
| Form filling | Maps natural language to form fields |
| Moderation | Returns structured flags instead of vague responses |
| Multi-step workflows | The LLM decides which function to call next |

### Prompting Your AI Agent

```
Create a content moderation system using function calling. Generate:

1. A tool definition for moderation decisions with fields:
   - approved: boolean
   - rejection_reason: string | null (enum: "spam", "hate_speech", "inappropriate", "other")
   - confidence: number (0-1)
   - flagged_categories: string[]
2. A function that calls the LLM with this tool and returns typed results
3. An Express/Next.js API route to moderate user-submitted content
```

---

## 13.7 Streaming Responses

For chat-like features, streaming provides a better user experience. Users see tokens arrive in real time instead of waiting for the full response.

### Server-Sent Events (SSE)

```typescript
// Next.js App Router: app/api/chat/stream/route.ts
import OpenAI from 'openai';
import { NextRequest } from 'next/server';

const openai = new OpenAI();

export async function POST(req: NextRequest) {
  const { message } = await req.json();

  const stream = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: message }],
    stream: true,
  });

  // Create a ReadableStream from the OpenAI stream
  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
        }
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
```

### Client-Side Consumption

```typescript
function useChatStream() {
  const [response, setResponse] = useState('');

  async function sendMessage(message: string) {
    setResponse('');

    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();

    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter((l) => l.startsWith('data: '));

      for (const line of lines) {
        const data = line.slice(6);
        if (data === '[DONE]') return;
        try {
          const { content } = JSON.parse(data);
          setResponse((prev) => prev + content);
        } catch {}
      }
    }
  }

  return { response, sendMessage };
}
```

### Prompting Your AI Agent

```
Build a streaming chat endpoint. Generate:

1. POST /api/chat that accepts { messages: { role, content }[] }
2. Streams the response using Server-Sent Events
3. Handles client disconnection (clean up the stream)
4. Includes a simple React hook for consuming the stream
5. Shows a typing indicator while waiting for the first token
```

---

## 13.8 Fallback & Degradation Strategies

AI services go down. APIs return errors. You need your app to degrade gracefully, not crash.

### Multi-Provider Fallback

```typescript
type AIProvider = 'openai' | 'anthropic' | 'local';

async function callWithFallback(
  prompt: string,
  options?: { preferredProvider?: AIProvider }
): Promise<string> {
  const providers: { name: AIProvider; call: () => Promise<string> }[] = [
    {
      name: 'openai',
      call: () => callOpenAI(prompt),
    },
    {
      name: 'anthropic',
      call: () => callAnthropic(prompt),
    },
  ];

  // Reorder so preferred provider is first
  if (options?.preferredProvider) {
    const idx = providers.findIndex((p) => p.name === options.preferredProvider);
    if (idx > 0) [providers[0], providers[idx]] = [providers[idx], providers[0]];
  }

  for (const provider of providers) {
    try {
      return await provider.call();
    } catch (error) {
      console.warn(`${provider.name} failed:`, error);
      continue; // Try next provider
    }
  }

  // All providers failed
  return 'I am temporarily unavailable. Please try again later.';
}
```

### Graceful Degradation

```typescript
async function enhancedSearch(query: string) {
  try {
    // Primary: AI-powered semantic search
    const aiResults = await semanticSearch(query);
    return aiResults;
  } catch (error) {
    console.warn('AI search failed, falling back to keyword search', error);

    // Fallback: traditional full-text search
    const fallbackResults = await prisma.document.findMany({
      where: {
        content: { contains: query, mode: 'insensitive' },
      },
      take: 10,
    });

    return fallbackResults.map((doc) => ({
      ...doc,
      similarity: 0, // No similarity score in fallback
      _fallback: true,
    }));
  }
}
```

### Prompting Your AI Agent

```
Implement an AI service with circuit breaker pattern. Generate:

1. A CircuitBreaker class with states: CLOSED, OPEN, HALF_OPEN
2. Failure threshold (5 failures in 60 seconds triggers open)
3. Recovery timeout (30 seconds before HALF_OPEN)
4. Integrate with your multi-provider fallback
5. Log state transitions for monitoring
```

---

## 13.9 Chapter Verification

Run these checks to verify you've completed the chapter:

```bash
# Check 1: AI API integration exists
grep -r "openai\|anthropic" src/ --include="*.ts" --include="*.tsx" | head -5

# Check 2: Embeddings and vector search set up
grep -r "pgvector\|embedding\|<=>\|<->" src/ --include="*.ts" --include="*.prisma"

# Check 3: RAG pipeline endpoint exists
grep -r "rag\|RAG\|retrieval" src/app/api/ --include="*.ts"

# Check 4: Function calling for structured output
grep -r "tools\|tool_calls\|function_call" src/ --include="*.ts"

# Check 5: Streaming endpoint
grep -r "ReadableStream\|text/event-stream\|stream:" src/app/api/
```

---

## Summary

You've learned how to add real AI features to your application:

- **LLM API integration**: Call OpenAI and Anthropic from your backend
- **Token management**: Track costs and enforce budgets
- **Embeddings & vector search**: Find semantically similar content with pgvector
- **RAG pipelines**: Ground AI answers in your own data
- **Function calling**: Get structured, typed output from LLMs
- **Streaming**: Build real-time chat experiences with SSE
- **Fallbacks**: Degrade gracefully when AI services fail

Your app is no longer just a CRUD interface — it's an intelligent system that understands, processes, and generates information.
