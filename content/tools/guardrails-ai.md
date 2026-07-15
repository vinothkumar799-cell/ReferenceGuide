---
title: Guardrails AI
category: AI Tools
difficulty: Intermediate
---

## What It Is

Guardrails AI is an open-source Python framework for **adding guardrails to LLM outputs** — enforcing structure, type safety, content policies, and business rules on model responses. Instead of hoping the LLM follows instructions, Guardrails lets you define a formal spec (using RAIL — Reliable AI Markup Language — or Pydantic models) and automatically validates, corrects, or re-prompts until the output conforms.

The framework wraps LLM calls with a **Guard** object that applies a pipeline: the raw LLM response is parsed, validated against defined validators, and either corrected (if a fixer is available), re-prompted (the LLM is asked to regenerate with error feedback), or rejected (if correction fails). This turns LLM output from unreliable text into structured, validated data.

## Key Concepts

**Guards** are the central wrapper. A guard wraps an LLM call (OpenAI, Anthropic, or any callable) with a RAIL spec or Pydantic model. Calling `guard(llm_api, prompt)` returns a validated response with a `validated_output` property (structured) and a `raw_llm_output` (original text). Guards also provide error history for debugging.

**Validators** are reusable functions that check specific properties of the output: `valid-length` (min/max tokens), `valid-url` (output is a URL), `two-words` (exactly two words), `provenance` (contains citations), `reading-time` (within time budget), `toxic-language` (profanity filter), and many more. Custom validators can be created with the `@validator` decorator.

**Output corrections** allow validators to fix outputs automatically. For example, a `valid-lowercase` validator can lowercase the output; a `extract-json` validator can attempt to parse and fix malformed JSON. Corrections avoid the cost and latency of re-prompting for simple format issues.

**Re-prompting** is used when automatic correction is not possible. The guard sends the original prompt plus the validation error message back to the LLM, asking for a corrected response. This can repeat up to `max_tries` times, with the error message becoming more specific each iteration.

**Structured data extraction** is a primary use case. Define a Pydantic model or RAIL spec with the expected output schema (types, nested objects, enums). Guardrails will re-prompt until the LLM returns valid structured data matching the schema — effectively turning free-text LLM responses into parseable JSON matching your schema.

**Rails** are pre-configured guard pipelines: `InputRail` (validate user input before sending to the LLM), `OutputRail` (validate LLM output before returning to the user), and `DialogRail` (manage multi-turn conversation guardrails). Rails compose multiple validators into a single guard configuration.

## When to Use It

Use Guardrails AI when you need **guaranteed output structure** from LLM calls — extracting typed JSON from text, ensuring enum values, checking format compliance (email, URL, date). It is also essential for **content moderation** (filtering toxic language, PII redaction, topic blocking), **hallucination prevention** (enforcing citation requirements, provenance checks), and any production scenario where raw LLM output must conform to a contract before reaching users. Avoid it for purely creative or open-ended tasks where structure enforcement would degrade quality.
