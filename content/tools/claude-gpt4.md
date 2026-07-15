---
title: Claude / GPT-4
category: AI Tools
difficulty: Beginner
---

## What It Is

Claude (by Anthropic) and GPT-4 (by OpenAI) are large language models (LLMs) that serve as the reasoning engine for AI-assisted software development. Throughout this textbook, you will use one or both as your "AI team members" — they generate code, debug errors, explain concepts, and help you architect systems.

These models are accessed via API calls from tools like VS Code extensions (Kilo Code, GitHub Copilot) or directly through web interfaces (chat.openai.com, claude.ai). They are not local — they run on massive GPU clusters and return responses over the internet.

## Why It's Used in This Textbook

| Reason | Detail |
|--------|--------|
| **Code generation** | Write entire functions, tests, config files from natural language prompts |
| **Debugging assistant** | Paste errors, get explanations and fixes |
| **Architecture guidance** | Ask "what's the best folder structure for a Next.js app?" |
| **Learning accelerator** | Explain unfamiliar APIs, patterns, or languages on demand |
| **Both models** | Compare outputs to catch mistakes and improve prompt quality |

## Key Concepts

### LLM Providers Comparison

| Feature | Claude (Anthropic) | GPT-4 (OpenAI) |
|---------|-------------------|----------------|
| Best for | Long context, nuanced reasoning, safety | Broad ecosystem, structured output, plugins |
| Context window | 200K tokens (Claude 3) | 128K tokens (GPT-4 Turbo) |
| Cost | ~$15/M input, ~$75/M output tokens | ~$30/M input, ~$60/M output tokens |
| Strength | Document analysis, code review, instruction following | Tool calling, chain-of-thought, code generation |
| API format | Anthropic Messages API | OpenAI Chat Completions API |

### API Key Management

Never hardcode API keys in source code. Use environment variables:

```bash
# .env file (never commit this)
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-proj-...
```

```javascript
// Access in Node.js
const apiKey = process.env.ANTHROPIC_API_KEY;
// Access in Python
import os
api_key = os.environ["OPENAI_API_KEY"]
```

Always add `.env` to your `.gitignore`.

### Prompt Design Patterns

Prompts are instructions you send to the model. Quality matters more than quantity.

| Pattern | Example | Why It Works |
|---------|---------|--------------|
| Role assignment | "You are a senior React developer..." | Frames the model's expertise |
| Chain-of-thought | "Let's think step by step." | Improves reasoning for multi-step problems |
| Few-shot | Provide 2–3 input/output examples | Teaches the model the expected format |
| Negative constraints | "Do NOT use TypeScript." | Eliminates unwanted approaches |
| Output formatting | "Return JSON with keys: name, version" | Makes output machine-parseable |

### Context Windows

The context window is the maximum input the model can accept (your prompt + conversation history + any files you include). Exceeding it causes the model to "forget" earlier content.

- **Claude 3**: 200K tokens (~150,000 words, roughly a 400-page book)
- **GPT-4 Turbo**: 128K tokens (~96,000 words)

Strategies to stay within limits:
- Include only relevant file sections, not entire files
- Summarize long conversation history before continuing
- Use the "new chat" approach for unrelated tasks

### Model Selection: Speed vs Quality

| Use Case | Recommended Model | Reasoning |
|----------|-------------------|-----------|
| Quick code snippet | Claude 3 Haiku or GPT-4 Mini | Fast, cheap, good enough |
| Complex architecture | Claude 3 Opus or GPT-4 Turbo | Highest reasoning quality |
| Debugging | Claude 3 Sonnet or GPT-4 | Balanced speed + accuracy |
| Reviewing large files | Claude 3 Opus (200K context) | Largest context window |
| Generating tests | GPT-4 or Claude 3 Sonnet | Good at structured output |

### Token Management

Tokens are pieces of words (~0.75 words per token). Every API call charges by token count.

```javascript
// Estimate tokens: ~1 token per 4 characters in English
const text = "Hello world";
const estimatedTokens = Math.ceil(text.length / 4); // 3 tokens

// With tiktoken (OpenAI)
import { encoding_for_model } from "tiktoken";
const enc = encoding_for_model("gpt-4");
const tokens = enc.encode("Hello world");
console.log(tokens.length); // 2
```

### Cost Optimization

| Strategy | Impact |
|----------|--------|
| Use smaller models for simple tasks | 10–20x cheaper |
| Trim conversation history | Reduces input tokens |
| Set max_tokens limits on output | Prevents runaway responses |
| Cache frequent prompts (Anthropic prompt caching) | 50% cost reduction on cached content |
| Batch non-urgent requests | Reduce total API calls |

## Basic Usage Example

### Via VS Code (Kilo Code Extension)

1. Install **Kilo Code** from the VS Code marketplace
2. Press `Ctrl+Shift+P` and select "Kilo Code: Set API Key"
3. Choose your provider (Anthropic or OpenAI)
4. Open a file, select some code, press `Ctrl+Shift+I`
5. Type: "Refactor this to use async/await"
6. The model edits your code inline

### Via Direct API Call (Python)

```python
# pip install anthropic
import anthropic

client = anthropic.Anthropic(api_key="YOUR_KEY")
response = client.messages.create(
    model="claude-3-opus-20240229",
    max_tokens=1000,
    messages=[
        {"role": "user", "content": "Write a Python function to merge two sorted lists."}
    ]
)
print(response.content[0].text)
```

```python
# pip install openai
from openai import OpenAI

client = OpenAI(api_key="YOUR_KEY")
response = client.chat.completions.create(
    model="gpt-4-turbo",
    messages=[
        {"role": "user", "content": "Write a Python function to merge two sorted lists."}
    ]
)
print(response.choices[0].message.content)
```

### Via Direct API Call (Node.js)

```javascript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const response = await client.messages.create({
  model: "claude-3-sonnet-20240229",
  max_tokens: 1000,
  messages: [{ role: "user", content: "Explain Git rebase in 3 sentences." }],
});
console.log(response.content[0].text);
```

### Prompt Template Example

```markdown
You are a senior TypeScript developer.
Write a React component that:

1. Accepts a `items: string[]` prop
2. Renders an unordered list
3. Each item has a delete button that removes it
4. Uses useState hook
5. Do NOT use any external libraries

Return only the component code, no explanation.
```

## Related Tools

- **Kilo Code** — VS Code extension that wraps Claude/GPT-4 for inline code generation
- **GitHub Copilot** — Autocomplete-style AI pair programmer powered by OpenAI
- **VS Code** — The editor where you interact with these models via extensions
- **Git** — Version control for the code these models help you write
