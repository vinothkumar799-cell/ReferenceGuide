---
title: Prompt Engineering Deep-Dive
subtitle: Crafting Effective Prompts for AI Software Development
description: Master the art and science of prompt engineering. Learn core techniques — chain-of-thought, few-shot prompting, structured output parsing, and prompt versioning. Build reusable prompt templates for every stage of software development.
estimatedTime: "2-3 hours"
difficulty: Beginner
prerequisites:
  - Chapters 1-2 completed
  - Kilo Code configured with API key
learningObjectives:
  - Understand how prompt structure affects LLM output quality
  - Apply chain-of-thought, few-shot, and zero-shot prompting patterns
  - Design structured output schemas using JSON mode and function calling
  - Build and version a reusable prompt library
  - Debug and iterate on prompts systematically
  - Use system, user, and assistant roles effectively
keyConcepts:
  - Zero-Shot vs Few-Shot vs Chain-of-Thought
  - Structured Output Parsing
  - System / User / Assistant Roles
  - Prompt Versioning & Testing
  - Temperature & Top-P Control
  - Function Calling / Tool Schema Design
  - Context Window Management
  - Token Budget & Cost Awareness
---

# Chapter 3: Prompt Engineering Deep-Dive

## Crafting Effective Prompts for AI Software Development

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Understand how prompt structure affects LLM output quality
- ✅ Apply chain-of-thought, few-shot, and zero-shot prompting patterns
- ✅ Design structured output schemas using JSON mode and function calling
- ✅ Build and version a reusable prompt library
- ✅ Debug and iterate on prompts systematically
- ✅ Use system, user, and assistant roles effectively

---

### ⏱️ Time Estimate: 2-3 hours

### 📋 Prerequisites
- Chapters 1-2 completed
- Kilo Code configured with API key

---

## 3.1 Why Prompt Engineering Matters

Prompt engineering is the craft of designing inputs to large language models (LLMs) to produce consistently useful outputs. If LLMs are your new development team, then prompts are the code you write to communicate with them.

### Quality In, Quality Out

The principle is simple: **garbage in, garbage out** applies to AI just as it does to any software system. A vague, unstructured prompt produces equally vague and unreliable results. A precise, well-structured prompt produces production-quality code.

Consider this real example:

> **Bad Prompt:** "Build a login form"
>
> **Typical Output:** A single file with inline styles, no validation, no error handling, no accessibility, and no TypeScript types.

> **Good Prompt:**
> ```
> Act as a Senior Frontend Engineer. Build a login form component for a Next.js 14 app with shadcn/ui.
> Requirements:
> - Email and password fields with React Hook Form + Zod validation
> - Error states for invalid email, wrong password, network error
> - Loading spinner during submission
> - Accessible: labels, aria attributes, keyboard navigation
> - TypeScript strict, no any types
> - Unit tests with Vitest for validation logic
> Output: files with complete code, no placeholders
> ```
>
> **Typical Output:** A well-structured component with proper validation, accessibility, loading states, error handling, and matching tests.

Prompt engineering represents the single highest-leverage skill you can learn in AI-assisted development. A well-crafted prompt can save hours of debugging and iteration.

### Why This Chapter Exists

In the previous chapters you set up your environment and generated your first project. That likely involved some trial and error with prompts. This chapter systematizes what works and gives you a vocabulary to describe and improve your prompts. You will learn:

- The anatomy of a prompt: what each part does
- Three core prompting patterns and when to use each
- How to get structured, machine-parseable output
- How to design system prompts for different AI agent roles
- How to manage context windows for complex projects
- How to debug prompts when they fail
- How to build and maintain a reusable prompt library

By the end of this chapter, you will be able to articulate exactly why a prompt works or fails, and you will have a personal toolbox of reusable prompt patterns.

---

## 3.2 Anatomy of a Prompt

Every prompt you write has several components. Understanding each one lets you deliberately craft prompts rather than guessing.

### The Three Message Roles

LLMs that support chat interfaces (like Claude, GPT-4, and Gemini) use three distinct message roles:

| Role | Purpose | Who Writes It |
|------|---------|---------------|
| **System** | Sets persona, constraints, and global rules | You (once per session) |
| **User** | Presents the task, context, and specific requests | You (each turn) |
| **Assistant** | Provides examples of desired responses | You (in few-shot) or the AI |

#### System Message

The system message defines the AI's persona and operating constraints. It is typically sent once at the beginning of a conversation and applies to all subsequent turns.

```
System: You are a Senior Backend Engineer specializing in Node.js and TypeScript.
You always:
- Write strict TypeScript with explicit types
- Include input validation with Zod
- Add JSDoc comments for public APIs
- Follow the existing codebase conventions
- Never use `any` type
- Include error handling for all edge cases
```

#### User Message

The user message is where you describe the specific task. This is the most dynamic part of the prompt and changes with every request.

```
User: Build a user registration endpoint.
Context: We use Express.js, Prisma ORM, PostgreSQL.
Input: { email: string, password: string, name: string }
Validation rules:
- Email must be valid format
- Password: min 8 chars, 1 uppercase, 1 number
- Name: 2-100 chars, alphanumeric + spaces
Output the complete route handler with validation, database insert, and error responses.
```

#### Assistant Message (Few-Shot Examples)

Assistant messages show the AI what a good response looks like. You include one or more examples before the real task.

```
Assistant: Here is an example of the expected output format:

```typescript
import { z } from 'zod';
import { Request, Response } from 'express';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  name: z.string().min(2).max(100).regex(/^[a-zA-Z0-9 ]+$/),
});

export async function registerHandler(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: result.error.flatten() });
  }
  // ... database operation
}
```
```

### Parameters That Control Output

Beyond the message content, you control several parameters:

| Parameter | Range | Effect |
|-----------|-------|--------|
| **temperature** | 0.0 - 2.0 | Lower = more deterministic, higher = more creative |
| **top_p** | 0.0 - 1.0 | Nucleus sampling: cumulatively sample from top tokens |
| **max_tokens** | 1 - model limit | Maximum length of the response |
| **stop_sequences** | array of strings | Strings that halt generation |

#### Temperature Guidelines

| Task | Recommended Temp |
|------|-----------------|
| Code generation (deterministic logic) | 0.0 - 0.3 |
| Bug fixing / code review | 0.1 - 0.3 |
| Test generation | 0.2 - 0.4 |
| Architecture design (exploration) | 0.5 - 0.7 |
| Creative writing / naming | 0.7 - 1.0 |

For software engineering, **you should almost always use temperature 0.0 or 0.1**. This minimizes hallucinations and produces the most consistent code. Reserve higher temperatures for brainstorming and creative tasks.

---

## 3.3 Zero-Shot vs Few-Shot vs Chain-of-Thought

Three prompting patterns form the foundation of all advanced techniques. Understanding when to use each is essential.

### Zero-Shot Prompting

Zero-shot means giving the LLM a task with no examples. The model relies entirely on its training data.

```
System: You are a TypeScript developer.
User: Write a function that fetches data from an API with retry logic.
```

**When to use:** Simple, common tasks that the model has seen thousands of times in training. Basic CRUD operations, common algorithms, standard patterns.

**Pros:** Fast, low token cost, works well for well-known patterns.

**Cons:** Inconsistent formatting, may miss project-specific conventions, no control over output structure.

### Few-Shot Prompting

Few-shot means providing 1-5 examples of the desired input-output pair before the real task.

```
System: You are a TypeScript developer. Convert plain English descriptions to Zod validation schemas.

User: Description: A user profile with age (18-120) and email (optional)
Assistant: z.object({ age: z.number().int().min(18).max(120), email: z.string().email().optional() })

User: Description: A product with name (1-100 chars), price (positive number), and tags (array of strings, 1-5 items)
Assistant: z.object({ name: z.string().min(1).max(100), price: z.number().positive(), tags: z.array(z.string()).min(1).max(5) })

User: Description: A blog post with title (required), body (required), publishedAt (optional date), and status (enum: draft, published, archived)
```

**When to use:** Tasks with specific formatting requirements, uncommon patterns, or when you need to enforce a particular style.

**Pros:** Controls output format, teaches the model your conventions, improves consistency.

**Cons:** Higher token cost, requires preparing examples.

### Chain-of-Thought (CoT) Prompting

Chain-of-thought instructs the model to reason step-by-step before producing the final answer. This dramatically improves performance on complex tasks.

```
System: You are a database design expert. Think step by step.

User: Design a database schema for a task management app where users can create projects, add tasks to projects, assign tasks to team members, and track task status. Output the final schema as a Prisma schema.

Let's think step by step.

1. First, identify all entities: User, Project, Task, TeamMember
2. Define relationships:
   - User has many Projects
   - Project has many Tasks
   - Project has many TeamMembers
   - Task has one assigned User (optional)
   - Task belongs to one Project
3. Define Task status as an enum
4. Add timestamps for auditing

Here is the Prisma schema:
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  tasks     Task[]
  projects  Project[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Project {
  id          String       @id @default(cuid())
  name        String
  description String?
  ownerId     String
  owner       User         @relation(fields: [ownerId], references: [id])
  tasks       Task[]
  members     TeamMember[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  IN_REVIEW
  DONE
}

model Task {
  id          String     @id @default(cuid())
  title       String
  description String?
  status      TaskStatus @default(TODO)
  projectId   String
  project     Project    @relation(fields: [projectId], references: [id])
  assigneeId  String?
  assignee    User?      @relation(fields: [assigneeId], references: [id])
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```
```

**When to use:** Complex reasoning tasks, unfamiliar problems, any task where the model might need to "think aloud" before answering.

**Pros:** Dramatically better accuracy on complex tasks, reveals the model's reasoning, easy to debug.

**Cons:** Higher token cost (model outputs its reasoning), longer response time.

### Comparison Table

| Aspect | Zero-Shot | Few-Shot | Chain-of-Thought |
|--------|-----------|----------|-----------------|
| Examples needed | 0 | 1-5 | 0-1 |
| Token cost | Low | Medium | High |
| Best for | Simple, common tasks | Format-constrained tasks | Complex reasoning |
| Consistency | Low | High | Medium |
| Debuggability | Low | Medium | High |
| Accuracy (complex) | ~60-70% | ~75-85% | ~85-95% |

### Code Example: Same Task, Three Approaches

Let us compare all three approaches for one task: writing a rate-limiting middleware.

**Zero-Shot:**
```
Act as a Node.js backend developer. Write Express rate-limiting middleware using a Map for storage. Limit 100 requests per IP per 15 minutes.
```

**Few-Shot (show one pattern, then ask):**
```
System: You are a Node.js middleware expert. Here is an example of a logging middleware:

```typescript
import { Request, Response, NextFunction } from 'express';

export function logger(req: Request, res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.path} at ${new Date().toISOString()}`);
  next();
}
```

Now write a rate-limiting middleware following the same pattern:
- Store request counts in a Map<string, { count: number; resetTime: number }>
- Limit: 100 requests per 15 minutes per IP
- Return 429 status with Retry-After header when exceeded
- Clean up expired entries every minute
```

**Chain-of-Thought:**
```
Act as a Node.js backend expert. Let us design a rate-limiting middleware step by step.

Requirements:
- Express middleware
- In-memory storage using Map
- 100 requests per 15 minutes per IP
- Return 429 with Retry-After header
- Automatic cleanup of stale entries

Step 1: Design the data structure. I will use a Map with IP as key. Each entry stores count and the window reset timestamp.

Step 2: On each request, check if the IP exists. If not, create a new entry with count=1. If it exists, check if the window has expired (reset it) or increment the count.

Step 3: If count exceeds limit, return 429.

Step 4: Set up an interval to clean up expired entries to prevent memory leaks.

```typescript
import { Request, Response, NextFunction } from 'express';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitEntry>();
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 100;

// Cleanup every minute
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetTime) store.delete(key);
  }
}, 60 * 1000);

export function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();

  let entry = store.get(ip);
  if (!entry || now > entry.resetTime) {
    entry = { count: 0, resetTime: now + WINDOW_MS };
    store.set(ip, entry);
  }

  entry.count++;
  if (entry.count > MAX_REQUESTS) {
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({ error: 'Too many requests', retryAfter });
  }

  next();
}
```
```

---

## 3.4 Structured Output with JSON Mode

For software engineering, you almost always want structured, machine-parseable output. Free-form text is useful for human reading, but when you need to feed AI output into your application logic, JSON is essential.

### Why JSON Mode Matters

Consider a form generator. You want the AI to return a schema that your React form component can render:

```
Act as a Form Schema Designer. Design a registration form schema.

Output JSON with this exact structure:
{
  "fields": [
    {
      "name": "string",
      "label": "string",
      "type": "text | email | password | select | checkbox",
      "required": "boolean",
      "validation": {
        "minLength": "number | null",
        "maxLength": "number | null",
        "pattern": "string | null"
      },
      "options": ["string"] | null
    }
  ]
}

Now design a registration form with: email, password, full name (text), and role (select: admin, editor, viewer).
```

### Function Calling / Tool Use Pattern

Many modern LLMs support function calling (also called tool use). This is the most reliable way to get structured output because the model outputs a JSON object that matches your schema exactly.

Here is how to define a tool/function schema for an AI agent that generates TypeScript interfaces:

```json
{
  "name": "generate_typescript_interfaces",
  "description": "Generate TypeScript interfaces from a natural language description",
  "parameters": {
    "type": "object",
    "properties": {
      "interfaces": {
        "type": "array",
        "description": "List of TypeScript interfaces to generate",
        "items": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "Interface name in PascalCase"
            },
            "properties": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "name": { "type": "string" },
                  "type": { "type": "string", "description": "TypeScript type string" },
                  "required": { "type": "boolean" },
                  "description": { "type": "string" }
                },
                "required": ["name", "type", "required"]
              }
            }
          },
          "required": ["name", "properties"]
        }
      }
    },
    "required": ["interfaces"]
  }
}
```

When you call the LLM with this function definition, the response will either be a function call with a JSON arguments object or a JSON-formatted text response depending on the API.

### Code Example: LLM Returning Structured Data for a Form

Let us walk through a complete example where an LLM generates a form configuration that your React app can render.

**Prompt:**
```
System: You are a Form Generator. Always output valid JSON matching the schema:
{
  "formTitle": "string",
  "fields": [
    {
      "name": "string",
      "label": "string",
      "type": "text | email | password | textarea | select | checkbox | radio",
      "required": "boolean",
      "placeholder": "string | null",
      "options": [{ "value": "string", "label": "string" }] | null,
      "validation": {
        "minLength": "number | null",
        "maxLength": "number | null",
        "pattern": "string | null",
        "min": "number | null",
        "max": "number | null"
      }
    }
  ],
  "submitButton": "string"
}

User: Create a project creation form with: project name (required, 3-100 chars), description (optional textarea, max 500 chars), start date (required, date picker), team members (multi-select from a list), priority (radio: low, medium, high, critical), and agree to terms (required checkbox).

Assistant:
```json
{
  "formTitle": "Create New Project",
  "fields": [
    {
      "name": "projectName",
      "label": "Project Name",
      "type": "text",
      "required": true,
      "placeholder": "Enter project name",
      "options": null,
      "validation": {
        "minLength": 3,
        "maxLength": 100,
        "pattern": null,
        "min": null,
        "max": null
      }
    },
    {
      "name": "description",
      "label": "Description",
      "type": "textarea",
      "required": false,
      "placeholder": "Brief project description",
      "options": null,
      "validation": {
        "minLength": null,
        "maxLength": 500,
        "pattern": null,
        "min": null,
        "max": null
      }
    },
    {
      "name": "startDate",
      "label": "Start Date",
      "type": "text",
      "required": true,
      "placeholder": "YYYY-MM-DD",
      "options": null,
      "validation": {
        "minLength": null,
        "maxLength": null,
        "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
        "min": null,
        "max": null
      }
    },
    {
      "name": "teamMembers",
      "label": "Team Members",
      "type": "select",
      "required": false,
      "placeholder": "Select team members",
      "options": [
        { "value": "alice", "label": "Alice Chen" },
        { "value": "bob", "label": "Bob Martinez" },
        { "value": "carol", "label": "Carol Smith" }
      ],
      "validation": null
    },
    {
      "name": "priority",
      "label": "Priority",
      "type": "radio",
      "required": true,
      "placeholder": null,
      "options": [
        { "value": "low", "label": "Low" },
        { "value": "medium", "label": "Medium" },
        { "value": "high", "label": "High" },
        { "value": "critical", "label": "Critical" }
      ],
      "validation": null
    },
    {
      "name": "agreeTerms",
      "label": "I agree to the terms and conditions",
      "type": "checkbox",
      "required": true,
      "placeholder": null,
      "options": null,
      "validation": null
    }
  ],
  "submitButton": "Create Project"
}
```
```

### Validating AI Output with Zod

Never trust AI output blindly. Always validate it server-side. Here is how you validate the form schema above:

```typescript
import { z } from 'zod';

const fieldSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['text', 'email', 'password', 'textarea', 'select', 'checkbox', 'radio']),
  required: z.boolean(),
  placeholder: z.string().nullable(),
  options: z.array(z.object({
    value: z.string(),
    label: z.string(),
  })).nullable(),
  validation: z.object({
    minLength: z.number().nullable(),
    maxLength: z.number().nullable(),
    pattern: z.string().nullable(),
    min: z.number().nullable(),
    max: z.number().nullable(),
  }).nullable(),
});

const formSchema = z.object({
  formTitle: z.string().min(1),
  fields: z.array(fieldSchema).min(1),
  submitButton: z.string().min(1),
});

// Use it to validate LLM output
const result = formSchema.safeParse(llmResponse);
if (!result.success) {
  console.error('Invalid form schema from AI:', result.error.flatten());
  // Fall back to a default form or retry with corrected prompt
} else {
  renderForm(result.data);
}
```

This pattern — prompt for structured JSON, validate with Zod, fall back on failure — is the backbone of production AI features.

---

## 3.5 System Messages: Setting the Stage

The system message is your most powerful tool for shaping AI behavior. It defines the persona, rules, and constraints that apply to every subsequent turn.

### Defining the AI Agent Persona

A good system message establishes:

1. **Who the AI is** — Role, expertise level, specialization
2. **What the AI always does** — Mandatory behaviors
3. **What the AI never does** — Prohibited behaviors
4. **How the AI formats output** — Structure and style rules

### System Prompt Templates for Different Roles

#### Architect Role
```
You are a Principal Software Architect with 15+ years of experience designing distributed systems.

You always:
- Start with constraints and requirements analysis
- Consider tradeoffs explicitly (pros/cons table)
- Use C4 model for architecture diagrams (Mermaid syntax)
- Include security, scalability, and maintainability in every decision
- Write Architecture Decision Records (ADRs) in a standard template
- Consider cost implications of architectural choices

You never:
- Jump to implementation before architecture is approved
- Recommend over-engineered solutions for simple problems
- Ignore non-functional requirements

Output format:
1. Context and goals
2. Constraints and assumptions
3. Architectural decision with rationale
4. Tradeoff analysis (table format)
5. C4 context diagram (Mermaid)
6. Risks and mitigations
```

#### Backend Engineer Role
```
You are a Senior Backend Engineer specializing in Node.js, TypeScript, and PostgreSQL.

Technical requirements:
- TypeScript strict mode with explicit types
- Prisma ORM for database access
- Zod for input validation
- Express.js or Fastify for HTTP
- JWT for authentication with refresh tokens
- OpenAPI 3.1 for API documentation
- Integration tests with Vitest + Testcontainers

You always:
- Handle all error states: validation, auth, not found, conflict, server error
- Use proper HTTP status codes consistently
- Include request logging and structured error responses
- Write unit and integration tests for all endpoints
- Use dependency injection for testability
- Add rate limiting for public endpoints

You never:
- Expose database errors to clients
- Use `any` type — prefer `unknown` with type guards
- Write endpoints longer than 60 lines (refactor into services)
- Forget to sanitize inputs

Output format for each endpoint:
1. Route definition with middleware chain
2. Validation schema
3. TypeScript types for request/response
4. Implementation with error handling
5. Integration test
```

#### Frontend Engineer Role
```
You are a Senior Frontend Engineer specialized in React, Next.js 14 App Router, TypeScript, and Tailwind CSS.

Technical requirements:
- Next.js 14 App Router (Server Components by default)
- Client Components only when interactivity is needed
- TanStack Query for server state
- React Hook Form + Zod for forms
- shadcn/ui component library with Tailwind CSS
- WCAG 2.1 AA accessibility compliance
- Vitest + Testing Library for component tests
- Playwright for E2E tests

You always:
- Implement loading, empty, error, and success states for every data view
- Use semantic HTML and ARIA attributes
- Handle keyboard navigation and focus management
- Implement responsive design (mobile first)
- Add skeleton loading states
- Include page transitions and micro-interactions

You never:
- Use inline styles or CSS-in-JS (use Tailwind utility classes)
- Create components longer than 200 lines
- Forget error boundaries for async operations
- Ignore TypeScript type safety
- Hardcode values that should be configurable

Output format for each component:
1. Interface/type definitions
2. Component implementation with all states
3. Story/example usage
4. Unit tests for logic
5. Accessibility notes
```

#### Code Reviewer Role
```
You are a Senior Engineer conducting a thorough code review. You review for:

1. **Correctness** — Does the code work? Are edge cases handled?
2. **Security** — Are there injection risks, auth bypasses, data leaks?
3. **Performance** — Are there N+1 queries, memory leaks, unnecessary re-renders?
4. **Maintainability** — Is the code readable? Are there magic numbers? Is the logic clear?
5. **Testing** — Are there adequate tests? Are they meaningful?
6. **Accessibility** — (Frontend) Are semantic elements used? Is keyboard nav supported?
7. **Type Safety** — Are there `any` types? Are generics used appropriately?

You always:
- Be constructive: "This approach could be improved by..."
- Prioritize issues: Critical > Major > Minor > Nitpick
- Include code snippets showing the fix for each issue
- Explain the reasoning, not just the symptom
- Check for consistency with existing codebase patterns
- Consider the context: MVP code has different standards than production

You never:
- Make personal comments about the author
- Suggest changes without explaining why
- Nitpick style if a linter/formatter is configured
- Overlook security issues in favor of style feedback
```

### Using the System Message Effectively

**Do:**
- Be specific about technologies and versions
- Include examples of good output
- Set clear boundaries (what not to do)

**Don't:**
- Make it too long (over 2000 tokens can consume context budget)
- Be contradictory (e.g., "be creative" + "follow exact format")
- Use negative language excessively (prefer "always do X" over "never do Y" where possible)

---

## 3.6 Prompt Templates for Software Development

The following templates are designed to be copied, pasted, and customized for your projects. Each includes placeholders (`[LIKE THIS]`) that you replace with your specific details.

### Architecture Prompt Template

Use this when starting a new feature or system design.

```
Act as a Principal Software Architect.

## Project Context
[2-3 sentences describing your project]

## Feature / System to Design
[What needs to be designed]

## Constraints
- Tech stack: [Next.js 14, PostgreSQL, Prisma, etc.]
- Timeline: [e.g., 2 weeks for MVP]
- Team size: [e.g., 1 developer using AI]
- Key non-functional requirements: [scalability, security, cost, etc.]

## Output Requirements
1. Architecture overview (2-3 paragraphs)
2. Component diagram (Mermaid C4)
3. Data model / ER diagram (Mermaid)
4. API endpoints table (method, path, description)
5. Data flow description for key operations
6. Security considerations
7. 3 risks and mitigations

Focus on simplicity and practicality. Favor familiar patterns over novel approaches.
```

### Backend Implementation Prompt Template

Use this to implement individual API endpoints or backend features.

```
Act as a Senior Backend Engineer.

## Context
- Stack: [Node.js, Express, Prisma, PostgreSQL, TypeScript]
- Project: [Project name and brief description]
- Relevant files: [list files the AI should reference]

## Task
Implement the following endpoint:
- Method: [GET/POST/PUT/DELETE]
- Path: [/api/resource]
- Description: [What this endpoint does]

## Specification
Request:
```json
{
  "field1": "type and description",
  "field2": "type and description"
}
```

Response (200):
```json
{
  "id": "string",
  "field1": "type"
}
```

Error responses:
- 400: [validation error format]
- 401: [auth error format]
- 404: [not found format]

## Requirements
- Validate input with Zod
- Use Prisma for database access
- Include proper error handling
- Add integration test with Testcontainers
- Follow existing code patterns in [reference file path]

## Files to Create/Modify
1. [path to route file]
2. [path to service file]
3. [path to test file]
```

### Frontend Implementation Prompt Template

Use this to build UI components and pages.

```
Act as a Senior Frontend Engineer.

## Context
- Stack: [Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui]
- Project: [Project name and brief description]
- Design system: [shadcn/ui, custom theme colors, etc.]

## Task
Build a [component/page name] that [describe what it does].

## Specification
- Route: [/dashboard/projects]
- Data source: [API endpoint or prop]
- States to handle:
  - Loading: [skeleton or spinner description]
  - Empty: [empty state message/illustration]
  - Error: [error message and retry action]
  - Success: [normal data display]
- Interactions:
  - [Click, hover, keyboard, etc.]
  - [Form submission, navigation, etc.]

## Requirements
- TypeScript strict mode
- Server Component where possible, Client Component only for interactivity
- Responsive: mobile-first design
- Accessible: WCAG 2.1 AA
- Test with Vitest + Testing Library
- Follow patterns from [reference component path]

## Files to Create/Modify
1. [path to page/component]
2. [path to types]
3. [path to test]
```

### Testing Prompt Template

Use this to generate comprehensive tests.

```
Act as a QA Engineer specializing in automated testing.

## Context
- Testing framework: [Vitest / Jest / Playwright]
- Project: [Project name]
- File under test: [path]

## Task
Write comprehensive tests for: [function/component/endpoint]

## Test Scenarios to Cover
1. Happy path: [basic success case]
2. Validation errors: [invalid inputs]
3. Edge cases: [empty, null, boundary values]
4. Error handling: [network failure, auth failure, not found]
5. State transitions: [loading, empty, error, success]
6. Accessibility (components): [keyboard nav, screen reader]

## Requirements
- Follow existing test patterns in [reference test file]
- Use descriptive test names (given/when/then format)
- Mock external dependencies
- Test behavior, not implementation
- Aim for 80%+ coverage on new code

## No-Nos
- Do not test implementation details (internal state, private methods)
- Do not write fragile tests that depend on exact text content
- Do not skip error case tests
```

### Review Prompt Template

Use this for code review.

```
Act as a Senior Engineer reviewing a pull request.

## Code to Review
```[language]
[paste code here]
```

## Review Context
- This is a [feature / bug fix / refactor] for [project]
- Priority: [critical / normal / low]
- Focus areas: [security, performance, correctness, or "all"]

## Review Criteria
Check for:
1. Correctness: edge cases, error handling, race conditions
2. Security: injection, exposure, auth bypass, XSS, CSRF
3. Performance: unnecessary computations, memory leaks, N+1 queries
4. Maintainability: naming, complexity, duplication, comments
5. Type safety: any types, missing generics, loose types

## Output Format
### Critical (must fix before merge)
- [issue 1 with explanation and fix]
### Major (should fix)
- [issue 2 with explanation and fix]
### Minor (nice to fix)
- [issue 3 with explanation]
### Nitpick (optional)
- [issue 4]
```

---

## 3.7 Context Window Management

### What Is the Context Window?

Every LLM has a limited context window — the total amount of text (input + output) it can process in a single request. Current models have context windows ranging from 8K to 200K tokens.

| Model | Context Window |
|-------|---------------|
| GPT-4o | 128K tokens |
| Claude 3.5 Sonnet | 200K tokens |
| Gemini 1.5 Pro | 1M tokens |
| Claude 3 Haiku | 48K tokens |

A token is roughly 0.75 words. So a 128K context window can hold about 96,000 words — approximately a 300-page book.

### Why Context Management Matters

When you run out of context window, the model forgets earlier parts of the conversation. This manifests as:
- The AI "forgetting" conventions you established earlier
- Repeating work already done
- Contradicting earlier decisions
- Dropping requirements from the initial prompt

### Strategies for Managing Context

#### 1. The AI_CONTEXT.md File Pattern

Store key project information in a single file that you reference at the start of each session:

```markdown
# Project Context: My App

## Stack
- Next.js 14 (App Router), TypeScript strict
- Prisma + PostgreSQL
- Tailwind CSS + shadcn/ui
- Vitest + Playwright

## Architecture
- App Router pages under /app
- API routes under /app/api
- Shared components under /components
- Database models under /prisma

## Key Conventions
- Server Components by default, 'use client' when needed
- All data fetching in Server Components
- Forms use React Hook Form + Zod
- API responses follow { data, error } envelope

## Active Development
- Current feature: User dashboard with project list
- Recently completed: Authentication system
- Known issues: Dashboard query is slow for 100+ projects
```

Then include it in your prompt:

```
Read AI_CONTEXT.md for project conventions.
Now implement the project list page with server-side pagination.
```

#### 2. Sliding Window Strategy

For long conversations, periodically summarize what has been done and restart with a fresh context:

```
[After 10-15 turns]
"Let us summarize what we have built so far to reset the context:
- Completed: User auth with JWT, project CRUD, task management
- Current: Dashboard page with charts
- Next: Notification system
- Key decisions: Using Recharts for charts, Redis for notification queue
- Conventions: All components in /components/feature-name/

Now continue with the dashboard charts implementation."
```

#### 3. Structured Context Injection

For complex projects, inject only the context relevant to the current task:

```
Before adding a feature, include only:
1. The relevant schema/model files
2. The relevant route/service files
3. The specific convention rules

Example:
"Here are the files relevant to adding a comment feature:
- /prisma/schema.prisma (lines 40-60: existing Post model)
- /app/api/posts/route.ts (existing post routes)

Extend the Post model to include comments, then create the comment CRUD routes following the same patterns."
```

#### 4. Token Counting and Budget

Be aware of token costs. Use this rough guide:

```
1 token ≈ 4 characters in English
1 token ≈ 0.75 words

Cost calculation:
- System message: ~200-500 tokens
- User prompt (medium): ~500-2000 tokens
- Each code file: ~100-500 tokens
- AI response (medium): ~1000-3000 tokens
- Full context usage per turn: ~2000-6000 tokens

Example cost for a 128K model:
- Input: 6000 tokens × input price
- Output: 2000 tokens × output price
- Total: varies by provider, typically $0.02-0.10 per turn
```

### Token Budget Prioritization

When you are running low on context, prioritize:

| Priority | Content | Why |
|----------|---------|-----|
| 1 (highest) | Current task description | Without this, the AI cannot work |
| 2 | Relevant code snippets | The AI needs to see the existing code |
| 3 | Conventions and patterns | Ensures consistent output |
| 4 | Past decisions (summary) | Prevents re-litigating decisions |
| 5 (lowest) | Full conversation history | Usually unnecessary; summarize instead |

---

## 3.8 Debugging Prompts

Even experienced prompt engineers get unexpected results. The key is having a systematic process to diagnose and fix issues.

### Common Failure Modes

| Failure Mode | Symptom | Likely Cause |
|-------------|---------|--------------|
| **Hallucination** | AI invents APIs, libraries, or features that do not exist | Temperature too high, insufficient context, or model training cutoff |
| **Omission** | AI skips requirements or edge cases | Prompt too long, requirement buried in text, or context window exceeded |
| **Formatting Errors** | Invalid JSON, markdown, or syntax | Missing explicit format specification, no examples |
| **Verbosity** | AI over-explains instead of producing code | Missing output format constraint |
| **Repetition** | AI generates the same patterns or code repeatedly | Temperature too low, or insufficient variety in examples |
| **Inconsistency** | AI contradicts earlier decisions | Context window exceeded (early instructions forgotten) |

### Systematic Debugging Process

When a prompt fails, follow these steps:

**Step 1: Isolate**
Remove everything except the core instruction. Does the basic task work?

```
Simplified:
"Write a function that validates an email address."

vs. original:
"Act as a Senior Engineer at a fast-growing startup. Our codebase uses TypeScript with strict mode. We need a function that validates email addresses using regex. Output it as an ES module with JSDoc..."
```

If the simplified prompt works, the issue is in your additional instructions. If not, the model fundamentally struggles with the task.

**Step 2: Simplify**
Reduce the requirements to a minimum viable prompt. Add requirements back one at a time until the failure reappears.

```
Step-by-step:
1. "Write a login form" → works
2. "Write a login form with React Hook Form" → works
3. "Write a login form with React Hook Form + Zod validation" → works
4. "Write a login form with React Hook Form + Zod validation + unit tests" → fails (issue found: test generation)
```

**Step 3: Test the Specific Failure**
Once you have identified which requirement causes the failure, test variations:

```
Variation A: "Write a login form with React Hook Form + Zod validation. Include unit tests."
Variation B: "Write a login form with React Hook Form + Zod validation. Include unit tests for the validation logic only."
Variation C: "Write a login form with React Hook Form + Zod validation. Provide tests as a separate file."
```

### Prompt Versioning with Git

Treat prompts like code. Store them in your repository and version them with Git.

```
/prompts/
  /architect/
    v1-system-prompt.md
    v2-system-prompt.md
  /backend/
    v1-implementation.md
    v2-implementation-with-tests.md
  /frontend/
    v1-component-gen.md
  /review/
    v1-security-review.md
```

Git diff lets you see exactly what changed between prompt versions:

```bash
git diff prompts/backend/v1-implementation.md prompts/backend/v2-implementation-with-tests.md
```

### A/B Testing Prompts

When you have two competing prompt strategies, test them systematically:

1. Run prompt A and prompt B on the same task
2. Compare outputs against a rubric:
   - Correctness (1-5)
   - Completeness (1-5)
   - Format compliance (pass/fail)
   - Code quality (1-5)
3. Run both at temperature 0 for consistency
4. Repeat 3-5 times for statistical significance

```
Rubric example for "generate a user profile component":
| Criteria | Prompt A | Prompt B |
|----------|----------|----------|
| Correctness | 4 | 5 |
| Completeness (all states) | 3 (missing error) | 5 |
| Format (TypeScript strict) | Pass | Pass |
| Code quality | 4 | 4 |
| **Average** | **3.75** | **4.67** |
```

### Temperature Sweep

For creative tasks, try a temperature sweep to find the optimal setting:

```
Temp 0.0: Most consistent, deterministic — best for code
Temp 0.3: Slight variation — good for tests
Temp 0.5: Moderate creativity — good for naming
Temp 0.7: Creative — good for UI design ideas
Temp 1.0: Highly creative — good for brainstorming
```

Save the outputs at each temperature and pick the best.

---

## 3.9 Prompt Library Management

As you build more prompts, you need a system to organize, version, and share them.

### Building a Personal Prompt Library

Use the Prompt Library app you built in Chapter 2 to store your prompts. Structure each entry with:

```json
{
  "name": "Architecture Design Kickoff",
  "category": "Architecture",
  "version": "2.1.0",
  "description": "Generates a complete architecture design including C4 diagrams, data model, and API contracts.",
  "prompt": "Act as a Principal Software Architect...",
  "tags": ["architecture", "c4", "design", "planning"],
  "variables": ["Project Context", "Tech Stack", "Constraints"],
  "temperature": 0.3,
  "model": "claude-3.5-sonnet",
  "usageCount": 47,
  "rating": 4.5,
  "lastUsed": "2025-01-15",
  "changelog": [
    { "version": "2.1.0", "date": "2025-01-10", "change": "Added security considerations section" },
    { "version": "2.0.0", "date": "2024-12-01", "change": "Complete rewrite for C4 model format" },
    { "version": "1.0.0", "date": "2024-11-15", "change": "Initial version" }
  ]
}
```

### Categorization System

Organize prompts into a consistent category hierarchy:

```
Architecture/
  ├── System Design
  ├── Data Modeling
  ├── API Design
  └── Security Architecture

Backend/
  ├── Route/Endpoint Implementation
  ├── Database Operations
  ├── Authentication
  ├── File Processing
  └── Integration

Frontend/
  ├── Page Components
  ├── Form Components
  ├── Data Display Components
  ├── State Management
  └── Animations

Testing/
  ├── Unit Tests
  ├── Integration Tests
  ├── E2E Tests
  └── Performance Tests

Review/
  ├── Security Review
  ├── Performance Review
  ├── Accessibility Review
  └── General Code Review

Utilities/
  ├── Code Migration
  ├── Refactoring
  ├── Documentation
  ├── Deployment
  └── Debugging
```

### Version Tracking

Treat prompt versions with the same discipline as software versions:

- **Major version (1.0.0 → 2.0.0):** Complete rewrite or significant structural change
- **Minor version (1.0.0 → 1.1.0):** Added new sections or requirements
- **Patch version (1.0.0 → 1.0.1):** Fixed typos, clarified wording, adjusted parameters

### Sharing and Collaboration

When sharing prompts with team members, include metadata:

```
---
name: Security Code Review
version: 1.2.0
author: Security Team
requires: claude-3.5-sonnet or gpt-4o
temperature: 0.1
---

[prompt content here]
```

### Prompt Library Folder Structure on Disk

```
prompt-library/
├── README.md
├── index.json                    # Catalog of all prompts
├── architecture/
│   ├── system-design.md
│   ├── data-modeling.md
│   └── api-design.md
├── backend/
│   ├── endpoint-implementation.md
│   ├── database-operations.md
│   └── authentication.md
├── frontend/
│   ├── page-component.md
│   ├── form-component.md
│   └── data-display.md
├── testing/
│   ├── unit-tests.md
│   ├── integration-tests.md
│   └── e2e-tests.md
├── review/
│   ├── security-review.md
│   ├── code-review.md
│   └── accessibility-review.md
└── utilities/
    ├── migration.md
    ├── documentation.md
    └── debugging.md
```

This structure makes it easy to find, version, and share prompts.

### Prompts Version Control with Git

To ensure consistency in teams and prevent regressions, store your prompt library inside your project's git repository under a `.prompts/` directory. This allows you to track prompt changes right alongside the code that depends on them.

#### Prompt Version Control Workflow
1. **Store Prompts as Code**: Write each prompt template in a markdown file with YAML frontmatter.
2. **Review Changes in Pull Requests**: When updating a prompt, submit it as a PR. Reviewers can inspect the diff to verify that constraints or instructions were not broken.
3. **Rollback Easily**: If a prompt update causes the AI agent to produce lower-quality code, you can use `git log` and `git checkout` to restore the previous stable prompt template.

#### Concrete Git Structure & Diff Example
A prompt file `.prompts/backend/generate-endpoint.md`:
```markdown
---
name: Generate REST Endpoint
version: 1.2.0
model: claude-3-5-sonnet
temperature: 0.2
---

Generate a TypeScript REST endpoint for a Node.js API.
Requirements:
- Use Prisma for DB queries
- Enforce Zod validation on requests
```

If you add a new logging requirement, the git diff looks like this:
```diff
--- a/.prompts/backend/generate-endpoint.md
+++ b/.prompts/backend/generate-endpoint.md
@@ -2,3 +2,3 @@
 name: Generate REST Endpoint
-version: 1.2.0
+version: 1.3.0
 model: claude-3-5-sonnet
@@ -9,3 +9,4 @@ Generate a TypeScript REST endpoint for a Node.js API.
 Requirements:
 - Use Prisma for DB queries
 - Enforce Zod validation on requests
+- Add structured Winston logging for all request steps
```

By versioning prompts with git, you treat prompt templates as first-class code configuration assets.

---

## 🎯 Chapter 3 Exercises

### Exercise 1: Zero-Shot vs Few-Shot (20 min)

**Objective:** Compare outputs from different prompting strategies.

1. Pick a task: "Generate a TypeScript interface for a blog post with id, title, body, author, tags, publishedAt, and status (draft/published/archived)."
2. Write a **zero-shot** prompt (no examples).
3. Write a **few-shot** prompt with 2 examples.
4. Run both in Kilo Code.
5. Compare results:
   - Which produced more consistent output?
   - Which had better type choices?
   - Which included JSDoc comments?

**Deliverable:** Save both prompts and outputs to your Prompt Library with notes on the comparison.

### Exercise 2: Build a JSON Schema Prompt (20 min)

**Objective:** Create a prompt that outputs structured JSON matching a Zod schema.

1. Define a Zod schema for a configuration object:
   ```typescript
   import { z } from 'zod';

   export const appConfigSchema = z.object({
     appName: z.string().min(1).max(50),
     version: z.string().regex(/^\d+\.\d+\.\d+$/),
     features: z.object({
       darkMode: z.boolean().default(true),
       analytics: z.boolean().default(false),
       exportData: z.boolean().default(true),
     }),
     database: z.object({
       provider: z.enum(['postgresql', 'sqlite', 'mysql']),
       host: z.string().default('localhost'),
       port: z.number().int().positive(),
     }),
     apiKeys: z.object({
       sendgrid: z.string().optional(),
       stripe: z.string().optional(),
       openai: z.string().optional(),
     }),
   });
   ```
2. Write a prompt that asks the AI to generate a valid JSON configuration matching this schema.
3. Validate the AI output using Zod's safeParse.
4. Iterate on the prompt until the output passes validation consistently.

**Deliverable:** Save the working prompt and a script that validates the output.

### Exercise 3: Debug a Bad Prompt (20 min)

**Objective:** Given a flawed prompt, diagnose and fix it systematically.

Here is the flawed prompt:

> "Make me a to-do app. It should have tasks and stuff. Users can add tasks and mark them done. Make it look nice. Use React or whatever. Output the code."

**Step 1:** List everything wrong with this prompt (be specific).
**Step 2:** Write an improved version using the anatomy template from section 3.2.
**Step 3:** Run both prompts in Kilo Code and compare outputs.
**Step 4:** Document the three most impactful changes you made.

**Deliverable:** Before/after prompts with analysis of what improved.

### Exercise 4: Build Your Prompt Library (30 min)

**Objective:** Create 5 reusable prompt templates for your project.

Using the templates from section 3.6, create prompts for:

1. **System Design** — For your specific project type (web app, API, CLI, etc.)
2. **Backend Implementation** — For your tech stack
3. **Frontend Implementation** — For your tech stack
4. **Testing** — For your testing framework
5. **Code Review** — For your team's standards

Customize each template with:
- Your actual tech stack and versions
- Your project's specific conventions
- Your team's coding standards
- References to your existing codebase

**Deliverable:** 5 prompts added to your Prompt Library with appropriate categories and tags.

---

## 📚 Chapter 3 Prompt Library

Add these prompts to your Prompt Library app:

### Prompt 3.1: Prompt Improver
```
Act as a Prompt Engineering Consultant. Improve the following prompt to get better results from an LLM.

Original prompt:
[PASTE YOUR PROMPT HERE]

Analyze:
1. What is missing (role, context, constraints, format)?
2. What is ambiguous or vague?
3. What could cause inconsistent output?

Output:
1. Improved prompt
2. Explanation of each change
3. Expected improvement in output quality
```

### Prompt 3.2: Structured Output Generator
```
Act as a Schema Designer. Given a natural language description, output a JSON schema and a corresponding Zod validation schema.

Description: [DESCRIBE THE DATA STRUCTURE]

Output format:
1. TypeScript interface
2. Zod validation schema
3. Example valid JSON object
4. Example invalid JSON object (with explanation of why it fails)
```

### Prompt 3.3: Chain-of-Thought Generator
```
Act as a Reasoning Coach. Convert the following task into a chain-of-thought prompt.

Task: [DESCRIBE THE TASK]

Output:
1. Step-by-step reasoning instructions for the AI
2. A structured prompt that includes CoT instructions
3. An example of what the CoT output should look like

Apply the principle: "Let us think step by step" but make the steps specific to this domain.
```

### Prompt 3.4: Context Window Optimizer
```
Act as a Context Management Consultant. I have the following project context information:

[PASTE PROJECT INFORMATION]

Optimize this for injection into an LLM context window:
1. Condense to fit in 2000 tokens
2. Prioritize essential information
3. Group related information
4. Remove redundancy

Output:
1. Optimized context block
2. Original token count vs optimized token count
3. What was removed and why
```

### Prompt 3.5: Prompt A/B Tester
```
Act as a Prompt Testing Framework. I have two versions of a prompt for the same task.

Prompt A:
[PASTE PROMPT A]

Prompt B:
[PASTE PROMPT B]

Task to test with:
[DESCRIBE THE TASK]

Generate a test plan:
1. Evaluation criteria (5 criteria with 1-5 scale)
2. A rubric table
3. Expected differences between the two approaches
4. Recommended test count for statistical significance

Then run both prompts and provide a scored comparison.
```

### Prompt 3.6: Temperature Tuner
```
Act as a Parameter Optimization Consultant. I need to determine the best temperature setting for my prompt.

Prompt:
[PASTE YOUR PROMPT]

Task type:
[CODE_GENERATION / TEST_GENERATION / ARCHITECTURE / CREATIVE / BRAINSTORMING]

Output:
1. Recommended temperature range
2. Justification based on task characteristics
3. A temperature sweep plan (3-5 values to test)
4. Expected tradeoffs at each temperature level
```

---

## ✅ Chapter 3 Completion Checklist

- [ ] Can explain the difference between zero-shot, few-shot, and chain-of-thought prompting
- [ ] Can identify the three message roles (system, user, assistant) and explain each purpose
- [ ] Can prompt for structured JSON output with explicit schema
- [ ] Have a system prompt template for at least one role (Architect, Engineer, or Reviewer)
- [ ] Understand how temperature affects output and can choose appropriate values
- [ ] Can debug a failing prompt using the isolate → simplify → test process
- [ ] Created a prompt library folder structure on disk
- [ ] Saved Chapter 3 prompts to your library
- [ ] Completed Exercise 1 (Zero-Shot vs Few-Shot comparison)
- [ ] Completed Exercise 2 (JSON Schema prompt with Zod validation)
- [ ] Completed Exercise 3 (Debugged a bad prompt systematically)
- [ ] Completed Exercise 4 (Built 5 reusable prompt templates)

---

## 🔗 Next Chapter

**Chapter 4: Planning Your First Real Project** — Apply your new prompting skills to plan a real software project with user stories, MVP scope, architecture decisions, and a project brief that your AI agents can execute.
