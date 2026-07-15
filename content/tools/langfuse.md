---
title: LangFuse
category: AI Tools
difficulty: Intermediate
---

## What It Is

LangFuse is an **open-source observability and evaluation platform** for LLM applications. It provides end-to-end tracing of LLM calls, prompt version management, evaluation datasets, and cost tracking — all through a single SDK that integrates with LangChain, OpenAI, and custom code. LangFuse helps teams understand what their LLM app is actually doing in production, compare prompt versions, and catch regressions before they affect users.

LangFuse operates on a **trace → span → observation** data model. Every LLM call, tool execution, or retrieval step is recorded as an observation within a span, and spans are nested within a trace representing a single user request or workflow execution. This gives full visibility into latency, token usage, and failure points across the entire application.

## Key Concepts

**Traces** represent a complete request or workflow execution (e.g., a single user chat, a batch document analysis). Each trace has a unique ID, timestamp, and metadata (user ID, session tags, custom properties). Traces group all related spans and observations together for debugging.

**Spans** are timed blocks of work within a trace (e.g., "retrieve documents", "call LLM", "validate output"). They can nest to represent hierarchical operations. Each span records start/end time, input/output, metadata, and status (success/error).

**Observations** are the finest-grained unit — individual LLM calls, embedding requests, or tool invocations. They include the exact prompt sent, the response received, token counts, model name, and latency. Observations power the cost and usage analytics dashboards.

**Evaluations** allow you to score traces or observations. You can create manual evaluations (human review scores), model-based evaluations (LLM-as-judge), or automated evaluations (regex checks, exact match). Scores are linked to specific traces and can be used to track regressions across prompt versions.

**Prompt management** provides version-controlled prompt templates stored in LangFuse. Prompts are referenced by name and version in code; when you update a prompt in LangFuse, the application picks up the new version without redeployment. Each prompt version records the template, variables, and config (model, temperature).

**Datasets** are collections of inputs with expected outputs for evaluation. You can run evaluation runs across a dataset, comparing different models, prompts, or configurations against ground-truth answers. This enables systematic regression testing for LLM applications.

## When to Use It

Use LangFuse when you have an LLM application in **production or staging** that needs observability — understanding why a response was bad, how much a feature costs, or which prompt version causes fewer errors. It is essential for teams doing **prompt engineering iteration** (compare versions A/B), **cost governance** (track spending per user/feature), and **quality monitoring** (detect regressions after model updates). It pairs naturally with LangChain (one-line integration) but works with any LLM framework via its generic Python/JS SDK.
