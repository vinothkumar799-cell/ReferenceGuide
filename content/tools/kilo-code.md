---
title: Kilo Code
category: AI Tools
difficulty: Beginner
---

## What it is

Kilo Code is an AI agent interface that operates within Visual Studio Code (VS Code), allowing developers to delegate complex software engineering tasks to an autonomous coding agent. Unlike a simple autocomplete or chat assistant, Kilo Code can orchestrate multi-step workflows: read files, write code, run terminal commands, install packages, create projects, and fix errors — all within the context of your existing project.

Kilo Code is built on top of large language models (LLMs) and uses a **reAct (reasoning + acting)** loop: it plans a sequence of actions, executes them, observes the results, and adjusts its plan accordingly. This makes it capable of tasks that require multiple steps and external feedback, such as debugging a failing test, refactoring a module across multiple files, or scaffolding an entire feature from a description.

Its key design principle is **context-awareness**. Kilo Code reads the workspace files, understands the project structure, the language, the frameworks in use, and any custom instructions provided through **context files** — making it dramatically more useful than generic AI coding assistants that operate on isolated file snippets.

## Why it's used in the textbook

Kilo Code is the **only tool that appears in every chapter** of the textbook (Chapters 1–12). It is not just a tool the textbook discusses — it is the tool used to *generate* significant portions of the textbook's code examples and project scaffold. Each chapter demonstrates a different aspect of Kilo Code's capabilities:

- **Chapter 1** (What Is Software): Setting up Kilo Code, creating context files, generating a "hello world" project.
- **Chapter 2** (AI-Native Dev Setup): Installing Kilo Code, configuring provider keys, creating AI_CONTEXT.md.
- **Chapter 3** (Planning Your First Project): Using Kilo Code to generate project plans, estimate effort, and create ticket descriptions.
- **Chapter 4** (Frontend Development): Multi-file generation of React components, form validation, API integration layers.
- **Chapter 5** (Backend Development): Generating API routes, database schemas, migration files, and service layers.
- **Chapter 6** (Architecture & Contracts): Using Kilo Code to generate OpenAPI specs, Zod schemas, and shared type packages.
- **Chapter 7** (Testing & Quality Gates): Generating unit tests, integration tests, and configuring CI pipelines.
- **Chapter 8** (Infrastructure & Deployment): Scaffolding Dockerfiles, Docker Compose files, and Kubernetes manifests.
- **Chapter 9** (Observability & Operations): Generating structured logging, metrics instrumentation, and health check endpoints.
- **Chapter 10** (Security Hardening): Generating security middleware, scanning configurations, and audit log implementations.
- **Chapter 11** (Scaling & Performance): Generating caching layers, connection pooling config, and load-testing scripts.
- **Chapter 12** (Portfolio & Career): Using Kilo Code to build a portfolio project that demonstrates mastery across all previous chapters.

The textbook treats Kilo Code not as a replacement for the developer, but as a **force multiplier** — the developer defines the architecture, logic, and quality standards; Kilo Code handles the implementation scaffolding, boilerplate, and mechanical transformations.

## Key concepts explained simply

### Agent Orchestration

Kilo Code operates through an orchestration loop that mimics how a human developer works:

1. **Receive a task** — the developer types a prompt or selects a pre-defined mode.
2. **Read context** — Kilo Code reads context files (like `AI_CONTEXT.md`), scans the project structure, and reads relevant files.
3. **Plan** — it formulates a multi-step plan (e.g., "I need to create a new API route, then a service function, then a test").
4. **Execute** — it uses tools (read file, write file, run terminal command, search) to carry out each step.
5. **Observe** — after each action, it reads the output or result to determine if the step succeeded.
6. **Adjust** — if an error occurs (e.g., a TypeScript compilation error), it reads the error message, diagnoses the issue, and fixes it.
7. **Report** — when the task is complete, it summarises what was done and any decisions made.

This loop repeats until the task is completed or the developer intervenes.

### Context Files (AI_CONTEXT.md)

Context files are the mechanism by which developers inject project-specific knowledge into Kilo Code. The primary context file is `AI_CONTEXT.md` at the project root, but any file can be referenced by the agent.

A typical `AI_CONTEXT.md` contains:

```markdown
# AI Context for Kilo Code

## Project Structure
- Monorepo with `packages/` for shared types and `apps/` for web and API
- TypeScript throughout, strict mode enabled
- Database: PostgreSQL via Prisma ORM

## Conventions
- Use functional React components with hooks — no class components
- API routes follow the /api/v1/resource pattern
- All database queries go through a service layer, never directly in controllers
- Tests use Vitest with React Testing Library

## Style Preferences
- No semicolons in JS/TS
- Single quotes for strings
- 2-space indentation
- Named exports only — no default exports

## Sensitive Files
- NEVER modify .env files or expose secrets
- NEVER overwrite existing migration files

## Current Focus
- Building the user authentication module
- Following the existing patterns in apps/api/src/auth/
```

Kilo Code reads this file at the start of every task and uses it to guide all code generation and decision-making. This ensures consistency across sessions and developers.

### Prompt Engineering for Code

Effective prompts for Kilo Code follow a structure that yields better results:

| Element | What to include | Example |
|---------|----------------|---------|
| Role | Who should the agent act as? | "You are a senior full-stack developer." |
| Context | Background about the project | "We use Next.js 14 with the App Router." |
| Task | What to do, clearly stated | "Create a user profile page with edit functionality." |
| Constraints | Boundaries and rules | "Use server actions for mutations. No client-side state management libraries." |
| Output format | How the result should be presented | "List all files created. Show the key code snippets." |

Example prompt to Kilo Code:

```
Role: You are a senior backend developer working on a SaaS application.

Task: Create a rate-limiting middleware for the Express API.

Constraints:
- Use the `express-rate-limit` package
- Apply different limits for authenticated vs unauthenticated users
- Store rate limit counters in Redis (not in-memory)
- The middleware should accept a config object with `windowMs`, `max`, and `keyGenerator`

Output: Show me the middleware file, a config example, and an integration test.
```

### Multi-File Generation

One of Kilo Code's most powerful capabilities is multi-file generation. A single prompt can produce an entire feature spanning several files — a new route handler, its corresponding service, the database schema update, migration, and tests — all consistent with each other because they are generated in a single agent session.

For example, the prompt "Create a products CRUD API with Prisma and Zod validation" might produce:

```
apps/api/src/products/products.controller.ts
apps/api/src/products/products.service.ts
apps/api/src/products/products.validation.ts
apps/api/src/products/products.test.ts
packages/database/prisma/schema.prisma  (updated)
```

Each file references correct import paths from the others because the agent sees the full project structure.

### Review Mode

Kilo Code has a **Review Mode** where, instead of writing code, it analyses existing code and provides feedback. This is useful for:

- **Code review** — point it at a PR diff and ask "what are the security concerns?"
- **Debugging** — show it a stack trace and ask "what went wrong?"
- **Architecture analysis** — ask "is this service layer following the single-responsibility principle?"
- **Performance audit** — ask "which N+1 queries exist in this data access layer?"

In Review Mode, Kilo Code reads files but does not write them unless explicitly asked.

### Agent Roles / Modes

Kilo Code supports different agent roles that constrain the agent's behaviour and tool access:

| Role | Tools available | Use case |
|------|---------------|----------|
| **Code** | Read, Write, Edit, Run Terminal | Full development — generating and modifying code |
| **Architect** | Read, Search, Think (no write) | Design discussions, code review, architecture decisions |
| **Debug** | Read, Run Terminal, Search | Troubleshooting — reading logs, running debug commands |
| **Ask** | Read, Search, Web Fetch | Q&A — answering questions about the codebase or documentation |
| **Test** | Read, Write, Edit, Run Terminal | Focused on writing and running tests |

Switching roles is as simple as selecting a mode from the Kilo Code interface or specifying it in the prompt.

## Basic usage example with code

### 1. Install Kilo Code

Open VS Code, go to the Extensions panel (Ctrl+Shift+X), search for **Kilo Code**, and install it. Alternatively:

```bash
# Via VS Code command line
code --install-extension kilocode.kilo-code
```

After installation, configure your preferred LLM provider in the extension settings (OpenAI, Anthropic, Gemini, or a local model via Ollama).

### 2. Create the AI context file

```markdown
# AI_CONTEXT.md

## Project Overview
Full-stack e-commerce application
- Frontend: Next.js 14 (App Router) + Tailwind CSS + shadcn/ui
- Backend: Next.js API routes (no separate server)
- Database: PostgreSQL + Prisma ORM
- Auth: NextAuth.js with GitHub OAuth
- Testing: Vitest + Playwright

## Coding Conventions
- TypeScript strict mode, no `any` unless unavoidable
- Server components by default, client components only when interactivity is needed
- All API responses follow { success: boolean, data?: T, error?: string }
- Environment variables in .env.local (never committed)

## Current Task Focus
- Building the product listing page with search and pagination
- Category filter sidebar
- Cart functionality using Zustand for client-side state
```

### 3. Generate a feature with Kilo Code

Prompt in the Kilo Code chat panel:

```
Create a product listing API endpoint that:
- Returns paginated products from Prisma
- Supports search by name and category filter
- Includes the product image URL and stock count
- Uses Zod for query parameter validation
- Returns appropriate HTTP status codes for errors

Follow the patterns in apps/api/src/products/ for consistency.
```

Kilo Code will:

1. Read the existing product schema in `prisma/schema.prisma`
2. Read an existing API route to understand the pattern
3. Create the new route file with pagination, search, filtering
4. Create a Zod validation schema for query params
5. Write a unit test for the endpoint
6. Run `npm run build` to check for TypeScript errors
7. Fix any issues automatically
8. Report the files created and any decisions made

### 4. Use Kilo Code in Debug mode

When a test fails, switch to Debug mode and paste the error:

```
The test "should return 400 when productId is invalid" is failing with:

  Expected: 400
  Received: 500

  Response body: { "error": "Cannot read properties of undefined (reading 'id')" }

  at apps/api/src/products/products.test.ts:42

Fix the bug.
```

Kilo Code will read the test file, read the route handler, identify the missing validation or null-check, fix the code, and rerun the test.

### 5. Use Kilo Code in Architect mode

```
Analyze the current authentication architecture in apps/api/src/auth/.

Questions:
1. Are we following the principle of least privilege for JWT tokens?
2. Is the refresh token rotation secure against replay attacks?
3. What would happen if the Redis store goes down?

Provide specific file references and recommendations.
```

In Architect mode, Kilo Code reads the relevant files and produces a written analysis without modifying anything.

### 6. Use Kilo Code for code review

```
Review the changes in this pull request (diff below). Flag:
- Any security vulnerabilities (SQL injection, XSS, mass assignment)
- Performance concerns (N+1 queries, missing indexes)
- Deviations from the project conventions defined in AI_CONTEXT.md
- Missing error handling or input validation

Provide a severity rating for each finding.
```

### 7. Scaffold a full feature from scratch

```
We need to add a "wishlist" feature.

Requirements:
- Authenticated users can add/remove products from their wishlist
- Wishlist is stored in the database (Prisma model: Wishlist, WishlistItem)
- API endpoints: POST /api/wishlist/add, POST /api/wishlist/remove, GET /api/wishlist
- UI: heart icon on product cards to toggle wishlist state
- The wishlist state should be persisted across sessions

Create:
1. The Prisma schema update (review before applying)
2. The API routes
3. A custom hook useWishlist() with optimistic updates
4. A WishlistButton component
5. Tests for the API routes
6. A Playwright test for the UI interaction

Start with the data model and work down to the UI.
```

### 8. Useful Kilo Code commands and patterns

```
# Start a new feature
"Create / add / implement [feature name]"

# Fix a bug
"Debug / fix / resolve [problem description]"

# Get information
"Explain how [component] works"
"Where is [concept] implemented?"

# Refactor
"Refactor [module] to use [pattern]"

# Test
"Write tests for [module]"
"Run tests and fix failures"
```

## Related tools mentioned in the textbook

- **GitHub Copilot** — The autocomplete-style AI assistant. Kilo Code is used for complex multi-step tasks; Copilot is used for inline code completion. They complement each other in the textbook's development workflow.
- **VS Code** — The editor that hosts Kilo Code as an extension. All Kilo Code interactions happen within the VS Code interface (sidebar chat, inline suggestions, terminal integration).
- **Docker** — Kilo Code generates Dockerfiles and Docker Compose files. The textbook's workflow is: Kilo Code generates the Dockerfile → Trivy scans the image → CodeQL scans the source.
- **GitHub Actions** — Kilo Code generates CI/CD pipeline configurations, including security scanning, testing, and deployment workflows that use the other tools in this textbook.
- **Playwright** — E2E testing framework. Kilo Code generates Playwright tests alongside unit tests, covering the full testing pyramid.
- **Prisma ORM** — The database toolkit used in the textbook. Kilo Code generates Prisma schemas, migrations, and service-layer queries in a consistent pattern.
- **All Security Tools (CodeQL, Dependabot, Snyk/Trivy, TruffleHog)** — Kilo Code generates the configuration files and CI integration YAML for every security tool in the textbook, making the developer's security setup fully automated.
