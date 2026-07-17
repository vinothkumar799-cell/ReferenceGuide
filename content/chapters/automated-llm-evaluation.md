---
title: Automated LLM Evaluation (CI/CD)
subtitle: LLM-as-a-Judge, Golden Datasets, and automated eval pipelines
description: Build regression testing frameworks and automated quality gates in GitHub Actions to measure LLM accuracy, safety, and reliability on every code commit.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapters 1-16 completed
learningObjectives:
  - Explain the LLM-as-a-Judge evaluation methodology
  - Design a structured "Golden Dataset" of reference queries and expected outputs
  - Calculate key RAG evaluation metrics: Faithfulness, Answer Relevance, and Context Recall
  - Configure a GitHub Actions workflow to run LLM evals and enforce pull request checks
keyConcepts:
  - LLM-as-a-Judge
  - Golden Dataset
  - RAG Triad (Faithfulness, Relevance, Recall)
  - CI/CD Quality Gates
---

# Chapter 34: Automated LLM Evaluation (CI/CD)

Exposing LLM features to production is relatively easy; ensuring those features remain reliable and accurate as prompts, models, and codebase architectures evolve is the real challenge. Unlike traditional software where unit tests check for exact outputs, AI application outputs are non-deterministic. To maintain quality control, we must implement **Continuous LLM Evaluation** within our CI/CD pipelines.

---

## 1. The RAG Triad of Evaluation

When evaluating a Retrieval-Augmented Generation system, we focus on three main metrics, known as the **RAG Triad**:

```
                       ┌────────────────┐
                       │   USER QUERY   │
                       └───────┬────────┘
                               │
            ┌──────────────────┼──────────────────┐
            │                  │ Context          │
            │                  ▼ Relevance        │
            │          ┌──────────────┐           │
            │          │  RETRIEVED   │           │
            │          │   CONTEXT    │           │
            │          └──────┬───────┘           │
            │                 │                   │
            │                 │ Faithfulness      │ Context
            │                 ▼                   │ Recall
    ┌───────▼───────┐  ┌──────▼───────┐           │
    │  LLM ANSWER   │<─┤ GROUND TRUTH │           │
    └───────────────┘  └──────────────┘           │
            ▲                                     │
            │                                     │
            └─────────────────────────────────────┘
                       Answer Relevance
```

1. **Faithfulness (Groundedness)**: Is the generated answer based *only* on the retrieved context? (Does it avoid hallucinations?)
2. **Answer Relevance**: Does the generated answer directly address the user's query? (Does it avoid irrelevant filler?)
3. **Context Recall (Retrieval Accuracy)**: Did the system retrieve all the necessary reference material needed to answer the query?

---

## 2. LLM-as-a-Judge Automation

Rather than relying on human review for every test run, we can use a capable model (like *GPT-4o* or *Claude 3.5 Sonnet*) as an automated evaluator, or "Judge." The judge is provided with strict scoring rubrics and returns evaluations in a structured format (such as JSON).

### Implementing a Faithfulness Evaluator Node

```typescript
import { OpenAI } from 'openai';

const openai = new OpenAI();

interface EvaluationResult {
  score: number; // 0.0 to 1.0
  reasoning: string;
}

async function evaluateFaithfulness(
  context: string,
  answer: string
): Promise<EvaluationResult> {
  const prompt = `
  You are an expert system auditor. Your task is to evaluate if a generated answer is fully grounded in and supported by the provided context.

  [Context]
  ${context}

  [Generated Answer]
  ${answer}

  Analyze the generated answer statement by statement. Determine if each statement can be directly inferred from the Context.
  Provide your response in JSON format matching this schema:
  {
    "score": <float between 0.0 and 1.0, representing the ratio of statements fully supported by the context>,
    "reasoning": "<step-by-step reasoning explaining your score>"
  }
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.0,
  });

  const parsed = JSON.parse(response.choices[0].message.content || '{}');
  return {
    score: parsed.score ?? 0.0,
    reasoning: parsed.reasoning ?? 'Failed to parse reasoning.',
  };
}
```

---

## 3. Golden Datasets

An evaluation framework is only as good as the tests it runs against. You must compile a **Golden Dataset**—a version-controlled JSON collection of high-quality, representative test cases that reflect production queries.

### Example Dataset Schema (`tests/evals/golden-dataset.json`)

```json
[
  {
    "id": "eval_001",
    "query": "How do I configure rate limiting on the API gateway?",
    "reference_context": "The API gateway supports Redis-backed rate limiting. Set variables LIMIT_RATE=100 and LIMIT_WINDOW=60s.",
    "expected_keywords": ["Redis-backed", "LIMIT_RATE", "LIMIT_WINDOW"]
  },
  {
    "id": "eval_002",
    "query": "What database driver is used in the staging backend?",
    "reference_context": "The staging server uses the PostgreSQL prisma-client dependency for data queries.",
    "expected_keywords": ["PostgreSQL", "prisma-client"]
  }
]
```

---

## 4. CI/CD Integration

To ensure changes do not degrade LLM performance, integrate evaluations directly into your build and deploy pipelines.

```
  Developer Git Push ──> Run Unit Tests ──> Run LLM Eval Suite ──> Check Scores ──> Block / Merge PR
```

### GitHub Actions CI Workflow (`.github/workflows/llm-evals.yml`)

```yaml
name: Continuous LLM Evaluation

on:
  pull_request:
    branches: [ main ]

jobs:
  evaluate:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Run Evals Script
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        run: |
          node scripts/run-llm-evals.js --threshold 0.85
```

The script `run-llm-evals.js` runs test queries from the Golden Dataset, computes scores using the LLM-as-a-Judge API, and exits with code `1` if any evaluation metric falls below the specified threshold (e.g., 85%). This blocks the PR from merging, preventing regression.
