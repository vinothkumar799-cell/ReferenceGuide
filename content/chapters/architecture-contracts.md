---
title: Architecture & Contracts First
subtitle: Design Before Code, Specs Before Implementation
description: Master contract-first development with OpenAPI 3.1, design database schemas with Mermaid ER diagrams, create C4 architecture diagrams, and generate type-safe clients from specs.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 3 completed (Planning, user stories, ADRs)
  - Your BLUEPRINT.md and ADRs ready
  - Familiarity with JSON/YAML syntax
learningObjectives:
  - Explain why contract-first development prevents integration bugs
  - Write an OpenAPI 3.1 specification for a REST API
  - Design a database schema using Mermaid ER diagrams
  - Create C4 architecture diagrams (Context, Container, Component)
  - Generate a type-safe API client from an OpenAPI spec using Orval
keyConcepts:
  - Contract-First Development
  - OpenAPI 3.1 Specification
  - Mermaid ER Diagrams
  - C4 Architecture Diagrams
  - Code Generation (Orval)
  - Type-Safe API Clients
---

# Chapter 6: Architecture & Contracts First

## Design Before Code, Specs Before Implementation

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Explain why contract-first development prevents integration bugs
- ✅ Write an OpenAPI 3.1 specification for a REST API
- ✅ Design a database schema using Mermaid ER diagrams
- ✅ Create C4 architecture diagrams (Context, Container, Component)
- ✅ Generate a type-safe API client from an OpenAPI spec using Orval

---

### ⏱️ Time Estimate: 2-3 hours

### 📋 Prerequisites
- Chapter 3 completed (planning, user stories, ADRs)
- Your project BLUEPRINT.md with MVP stories defined
- Node.js 18+ installed
- A text editor (VS Code recommended)
- Familiarity with JSON or YAML syntax

---

## 4.1 The Contract-First Mindset

Most teams write code first, then document the API. This is **code-first** and it leads to:
- Frontend and backend teams blocking each other
- APIs that are inconsistent or hard to use
- Documentation that's always outdated
- Integration bugs discovered late

**Contract-first** flips the order:

```
┌─────────────────────────────────────────────────────────────────┐
│                    CODE-FIRST (Painful)                         │
│                                                                 │
│  Backend Code ──► Frontend Code ──► API Docs (always late)      │
│       │                │                                        │
│       └── "The API changed?!" ◄──┘                              │
│                       💥 Integration bugs                       │
├─────────────────────────────────────────────────────────────────┤
│                  CONTRACT-FIRST (Peaceful)                      │
│                                                                 │
│  API Contract (OpenAPI) ──► Backend Code                        │
│         │                    Frontend Code (auto-generated)      │
│         │                    Tests (auto-generated)              │
│         │                    Docs (auto-generated)               │
│                                                                 │
│  "Everyone agrees on the contract first. No surprises." ✨      │
└─────────────────────────────────────────────────────────────────┘
```

### The Contract is the Source of Truth

> **"Contract first" means you write the API specification before ANY implementation code. The spec is the single source of truth. Frontend, backend, tests, and docs all derive from it.**

### Benefits for AI-Assisted Development

| Aspect | Without Contract | With Contract |
|---|---|---|
| **Frontend AI** | Guesses endpoint shapes, often wrong | Gets exact types from spec |
| **Backend AI** | Defines routes arbitrarily | Follows the spec exactly |
| **Integration** | Manual coordination, bugs | Type-safe, compile-time checks |
| **Changes** | "Just update the code" — breaks things | Update spec, regenerate everything |
| **Testing** | Ad-hoc mocks | Auto-generated from spec |

---

## 4.2 OpenAPI 3.1 Specification

OpenAPI (formerly Swagger) is the industry standard for describing REST APIs.

### Anatomy of an OpenAPI Spec

```yaml
openapi: "3.1.0"
info:
  title: Prompt Library API
  description: API for managing AI prompts, categories, and tags
  version: "1.0.0"
  contact:
    name: API Support
    url: https://prompt-library.dev/support

servers:
  - url: http://localhost:3001/api/v1
    description: Local development
  - url: https://api.prompt-library.dev/v1
    description: Production

paths:
  /prompts:
    get:
      summary: List all prompts
      operationId: listPrompts
      parameters:
        - name: search
          in: query
          schema:
            type: string
          description: Filter prompts by keyword
        - name: category
          in: query
          schema:
            type: string
          description: Filter by category slug
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
      responses:
        "200":
          description: A paginated list of prompts
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/PaginatedPrompts"
        "400":
          description: Invalid query parameters
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"

    post:
      summary: Create a new prompt
      operationId: createPrompt
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/CreatePromptInput"
      responses:
        "201":
          description: Prompt created successfully
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Prompt"
        "422":
          description: Validation error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ValidationError"

  /prompts/{id}:
    get:
      summary: Get a prompt by ID
      operationId: getPrompt
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: The requested prompt
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Prompt"
        "404":
          $ref: "#/components/responses/NotFound"

components:
  schemas:
    Prompt:
      type: object
      required: [id, title, text, createdAt, updatedAt]
      properties:
        id:
          type: string
          format: uuid
          example: "a1b2c3d4-1234-5678-9abc-def012345678"
        title:
          type: string
          minLength: 1
          maxLength: 200
          example: "CAPM Formula Explainer"
        text:
          type: string
          minLength: 1
          maxLength: 10000
          example: "Explain the Capital Asset Pricing Model..."
        tags:
          type: array
          items:
            type: string
          example: ["finance", "formula", "investing"]
        categoryId:
          type: string
          format: uuid
          nullable: true
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time

    CreatePromptInput:
      type: object
      required: [title, text]
      properties:
        title:
          type: string
          minLength: 1
          maxLength: 200
        text:
          type: string
          minLength: 1
          maxLength: 10000
        tags:
          type: array
          items:
            type: string
        categoryId:
          type: string
          format: uuid

    PaginatedPrompts:
      type: object
      required: [data, meta]
      properties:
        data:
          type: array
          items:
            $ref: "#/components/schemas/Prompt"
        meta:
          type: object
          properties:
            total:
              type: integer
            page:
              type: integer
            limit:
              type: integer
            totalPages:
              type: integer

    Error:
      type: object
      properties:
        code:
          type: string
        message:
          type: string

    ValidationError:
      allOf:
        - $ref: "#/components/schemas/Error"
        - type: object
          properties:
            errors:
              type: array
              items:
                type: object
                properties:
                  field:
                    type: string
                  message:
                    type: string

  responses:
    NotFound:
      description: The specified resource was not found
      content:
        application/json:
          schema:
            $ref: "#/components/schemas/Error"
```

### Key Components of OpenAPI

| Section | Purpose | Example |
|---|---|---|
| **openapi** | Version of the spec itself | `3.1.0` |
| **info** | API metadata | title, version, description |
| **servers** | Base URLs for the API | dev, staging, production |
| **paths** | All endpoints organized by path | `/prompts`, `/prompts/{id}` |
| **components/schemas** | Reusable data models | `Prompt`, `User`, `Error` |
| **components/responses** | Reusable response patterns | `NotFound`, `Unauthorized` |

### Design-First Tips

1. **Use `operationId`** — Every endpoint gets a unique name. Code generators use this for function names.
2. **Use `$ref`** — Don't repeat yourself. Define models once in `components/schemas`.
3. **Use proper HTTP status codes** — 200 for success, 201 for created, 400 for bad request, 404 for not found, 422 for validation, 500 for server error.
4. **Document error responses** — Every endpoint should document at least one error response.

### AI Prompt: OpenAPI Spec Generator

> **Prompt 4.1: OpenAPI Spec Generator**
> ```
> Act as a Senior API Designer. Generate an OpenAPI 3.1 specification for my API.
>
> Project: [PROJECT NAME]
> Description: [2-3 SENTENCES]
> Resources: [LIST - e.g., prompts, categories, tags, users]
> Base path: /api/v1
>
> For each resource include:
> - GET /{resource} (list with pagination)
> - GET /{resource}/{id} (get by ID)
> - POST /{resource} (create)
> - PATCH /{resource}/{id} (update)
> - DELETE /{resource}/{id} (delete)
>
> Output: Complete OpenAPI 3.1 YAML spec with:
> - info, servers, paths
> - Request/response schemas in components
> - Proper status codes for success and errors
> - Format: uuid for IDs, date-time for timestamps
> - Pagination support with meta
> ```

---

## 4.3 Database Schema Design with Mermaid ER

Before writing migrations, design your database schema visually using **Mermaid ER diagrams**.

### Mermaid ER Syntax

Mermaid ER diagrams use a simple text format that renders as an entity-relationship diagram.

```mermaid
erDiagram
    Prompt {
        uuid id PK
        string title
        text text
        datetime createdAt
        datetime updatedAt
        uuid categoryId FK
    }

    Category {
        uuid id PK
        string name
        string slug
        string description
        datetime createdAt
    }

    Tag {
        uuid id PK
        string name
        string slug
    }

    PromptTag {
        uuid promptId FK
        uuid tagId FK
    }

    Prompt ||--o{ PromptTag : has
    Tag ||--o{ PromptTag : used_in
    Category ||--o{ Prompt : contains
```

### Understanding ER Notation

| Notation | Meaning |
|---|---|
| `||--o{` | One to many (Category has many Prompts) |
| `||--||` | One to one |
| `}o--o{` | Many to many (Prompts <-> Tags via PromptTag) |
| `|o--o{` | Zero or one to many |
| `PK` | Primary Key |
| `FK` | Foreign Key |

### Naming Conventions

| Convention | Example | Why |
|---|---|---|
| **Table names: PascalCase, singular** | `Prompt`, `Category` | Prisma/Knex convention |
| **Primary key: `id`** | `id` UUID | Universal, consistent |
| **Foreign key: `{table}Id`** | `categoryId` | Clear relationship |
| **Timestamps: `createdAt`, `updatedAt`** | `createdAt` | Prisma convention |
| **Soft delete: `deletedAt`** | `deletedAt` | Non-destructive |

### From ER to Prisma Schema

The Mermaid diagram translates directly to a Prisma schema:

```prisma
model Prompt {
  id         String    @id @default(uuid())
  title      String
  text       String
  tags       String[]  // Simple array for MVP
  categoryId String?
  category   Category? @relation(fields: [categoryId], references: [id])
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  promptTags PromptTag[]
}

model Category {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  description String?
  createdAt   DateTime @default(now())

  prompts     Prompt[]
}

model PromptTag {
  promptId String
  tagId    String
  prompt   Prompt @relation(fields: [promptId], references: [id])
  tag      Tag    @relation(fields: [tagId], references: [id])

  @@id([promptId, tagId])
}

model Tag {
  id        String     @id @default(uuid())
  name      String
  slug      String     @unique

  promptTags PromptTag[]
}
```

### AI Prompt: Database Schema Designer

> **Prompt 4.2: Database Schema Designer**
> ```
> Act as a Senior Database Architect. Design a database schema for my application.
>
> App: [PROJECT NAME]
> Entities: [LIST - e.g., User, Prompt, Category, Tag]
> Key relationships: [DESCRIBE - e.g., "A prompt belongs to one category and has many tags"]
> Database: PostgreSQL (via Prisma)
>
> Output:
> 1. Mermaid ER diagram (erDiagram syntax)
> 2. Prisma schema (all models with fields, types, relations, indexes)
> 3. Key design decisions with rationale
> 4. Index recommendations for common queries
> ```

---

## 4.4 C4 Architecture Diagrams

The **C4 model** diagrams software architecture at four levels: Context, Container, Component, Code.

### Level 1: System Context

Shows your system in the context of its users and external systems.

```mermaid
C4Context
    title System Context - Prompt Library

    Person(user, "User", "Saves and searches AI prompts")
    System(promptLib, "Prompt Library", "Web app for managing AI prompts")

    System_Ext(browser, "Browser Storage", "localStorage API")

    Rel(user, promptLib, "Uses", "HTTPS")
    Rel(promptLib, browser, "Reads/Writes data", "localStorage API")
```

### Level 2: Container

Shows the high-level technical containers (web app, API, database).

```mermaid
C4Container
    title Container Diagram - Prompt Library

    Person(user, "User", "Saves and searches prompts")

    System_Boundary(app, "Prompt Library") {
        Container(webapp, "Next.js App", "React, TypeScript, Tailwind", "Server-side rendered web app with client-side interactivity")
        Container(api, "API Layer", "Next.js API Routes", "REST API for CRUD operations")
        Container(db, "Database", "PostgreSQL", "Persistent data storage")
        Container(cache, "Redis Cache", "Redis", "Session and query caching")
    }

    Rel(user, webapp, "Uses", "HTTPS")
    Rel(webapp, api, "API calls", "HTTP/REST")
    Rel(api, db, "Reads/Writes", "Prisma ORM")
    Rel(api, cache, "Caches queries", "ioredis")
```

### Level 3: Component

Shows the components inside a single container.

```mermaid
C4Component
    title Component Diagram - Prompt Library API Container

    ContainerDb(db, "PostgreSQL", "Database")

    Component(promptCtrl, "Prompt Controller", "FastAPI", "Handles CRUD for prompts")
    Component(categoryCtrl, "Category Controller", "FastAPI", "Manages categories")
    Component(tagCtrl, "Tag Controller", "FastAPI", "Manages tags")
    Component(authMid, "Auth Middleware", "JWT", "Validates API tokens")
    Component(prismaSvc, "Prisma Service", "Prisma ORM", "Database access layer")

    Rel(promptCtrl, prismaSvc, "Uses")
    Rel(categoryCtrl, prismaSvc, "Uses")
    Rel(tagCtrl, prismaSvc, "Uses")
    Rel(prismaSvc, db, "Reads/Writes")
    Rel(authMid, promptCtrl, "Authenticates requests")
    Rel(authMid, categoryCtrl, "Authenticates requests")
```

### When to Use Each Level

| Level | Audience | When to Create |
|---|---|---|
| **Level 1: Context** | Stakeholders, new team members | Project kickoff |
| **Level 2: Container** | Developers, DevOps | Before choosing tech stack |
| **Level 3: Component** | Developers | Before implementing |
| **Level 4: Code** | Developers | During implementation (class/function level) |

### AI Prompt: C4 Diagram Generator

> **Prompt 4.3: C4 Diagram Generator**
> ```
> Act as a Software Architect. Generate C4 architecture diagrams for my project.
>
> Project: [PROJECT NAME]
> Description: [2-3 SENTENCES]
> Users: [WHO USES IT?]
> External systems: [LIST - e.g., Stripe, SendGrid, AWS S3]
> Containers: [LIST - e.g., Next.js frontend, FastAPI backend, PostgreSQL database]
>
> Output Mermaid C4 diagrams for:
> 1. System Context (C4Context)
> 2. Container (C4Container) - with technology labels
> 3. Key Components inside the API container (C4Component)
>
> Include meaningful person/system titles and relationship descriptions.
> ```

---

## 4.5 Code Generation from Contracts

Once you have an OpenAPI spec, you can **generate code** from it. This is where the contract-first approach pays off.

### Orval: Type-Safe API Client Generation

[Orval](https://orval.dev/) generates TypeScript API clients from OpenAPI specs.

```bash
# Install Orval
npm install -D orval

# Create orval.config.ts
```

```typescript
import { defineConfig } from "orval";

export default defineConfig({
  promptLibrary: {
    input: "./api-spec.yaml",      // Your OpenAPI spec
    output: {
      target: "./src/api/generated",  // Output directory
      client: "react-query",          // React Query mutations
      baseUrl: "/api/v1",
    },
    hooks: {
      afterAllFilesWrite: "prettier --write",
    },
  },
});
```

```bash
# Run generation
npx orval
```

### What Gets Generated

Running Orval on the Prompts API spec generates:

**TypeScript Types:**

```typescript
// src/api/generated/schemas/prompt.ts
export interface Prompt {
  id: string;
  title: string;
  text: string;
  tags: string[];
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePromptInput {
  title: string;
  text: string;
  tags?: string[];
  categoryId?: string;
}

export interface PaginatedPrompts {
  data: Prompt[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

**React Query Hooks:**

```typescript
// src/api/generated/endpoints/prompts.ts
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiClient } from "../client";

export const useListPrompts = (
  params?: { search?: string; page?: number; limit?: number },
) =>
  useQuery({
    queryKey: ["prompts", params],
    queryFn: () => apiClient.listPrompts(params),
  });

export const useCreatePrompt = () =>
  useMutation({
    mutationFn: (data: CreatePromptInput) =>
      apiClient.createPrompt({ data }),
  });

export const useGetPrompt = (id: string) =>
  useQuery({
    queryKey: ["prompt", id],
    queryFn: () => apiClient.getPrompt(id),
    enabled: !!id,
  });
```

### Type Safety in Action

```typescript
// ❌ Without generated types — runtime errors
const res = await fetch("/api/v1/prompts");
const data = await res.json();
// What's in data? Who knows!

// ✅ With generated types — compile-time safety
import { useListPrompts } from "@/api/generated/endpoints/prompts";

function PromptList() {
  const { data, isLoading, error } = useListPrompts({ page: 1, limit: 20 });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {data.data.map((prompt) => (
        <li key={prompt.id}>{prompt.title}</li>
      ))}
    </ul>
  );
}
```

### The Code Generation Pipeline

```
┌────────────────┐     ┌──────────────┐     ┌──────────────────┐
│  OpenAPI Spec  │────►│    Orval     │────►│  Generated Code  │
│  (api-spec.yaml)│     │  (orval dev) │     │                  │
│                │     │              │     │  • TypeScript     │
│  Single source  │     │  Reads spec  │     │    types         │
│  of truth       │     │  and config  │     │  • API client    │
│                │     │              │     │  • React hooks   │
│                │     │              │     │  • Zod schemas   │
│                │     │              │     │  • Mock handlers  │
└────────────────┘     └──────────────┘     └──────────────────┘
```

### Alternative Code Generators

| Tool | Language | Output | Best For |
|---|---|---|---|
| **Orval** | TypeScript | React hooks, types, mocks | Frontend apps |
| **OpenAPI Generator** | Multi-language | Server stubs, client SDKs | Any language |
| **Huma** | Go | Router, validation, docs | Go backends |
| **Fern** | Multi-language | SDKs, docs, client libs | API-first companies |
| **Kiota** | Multi-language | API clients | Microsoft ecosystem |

### AI Prompt: Code Generation Setup

> **Prompt 4.4: Code Generation Setup**
> ```
> Act as a Senior DevOps Engineer. Set up code generation from my OpenAPI spec.
>
> Framework: Next.js 14 with TypeScript
> API client: Orval + React Query
> OpenAPI spec location: ./api-spec.yaml
>
> Generate:
> 1. orval.config.ts configuration file
> 2. package.json scripts for generation
> 3. Generated output folder structure
> 4. Example component using a generated hook
> 5. CI/CD check to validate spec on PR
>
> Output: Complete setup instructions with file contents.
> ```

---

## 4.6 Putting It All Together

The contract-first workflow for building a feature:

```
┌──────────────────────────────────────────────────────┐
│  Step 1: User Story                                  │
│  "As a user, I want to create a prompt..."           │
├──────────────────────────────────────────────────────┤
│  Step 2: ADR (if needed)                             │
│  "ADR-005: Use TanStack Query for data fetching"     │
├──────────────────────────────────────────────────────┤
│  Step 3: OpenAPI Endpoint                            │
│  POST /prompts — defined in api-spec.yaml            │
├──────────────────────────────────────────────────────┤
│  Step 4: Database Schema                             │
│  Add to Mermaid ER + Prisma schema                   │
├──────────────────────────────────────────────────────┤
│  Step 5: Generate Code                               │
│  npx orval — generates types + hooks                 │
├──────────────────────────────────────────────────────┤
│  Step 6: Implement Frontend                          │
│  Use generated hooks, render UI                     │
├──────────────────────────────────────────────────────┤
│  Step 7: Implement Backend                           │
│  Follow spec, validate with spec                     │
├──────────────────────────────────────────────────────┤
│  Step 8: Verify                                      │
│  Types match, tests pass, UI works                   │
└──────────────────────────────────────────────────────┘
```

### Your Project Structure After This Chapter

```
prompt-library/
├── api-spec.yaml              # ← OpenAPI contract (you write this)
├── docs/
│   ├── architecture.md        # ← C4 diagrams (you write this)
│   └── database.md            # ← ER diagrams + Prisma schema
├── src/
│   ├── api/
│   │   └── generated/         # ← Auto-generated by Orval
│   │       ├── schemas/
│   │       ├── endpoints/
│   │       └── client.ts
│   ├── app/                   # Next.js App Router pages
│   └── components/            # React components
├── prisma/
│   └── schema.prisma          # Database schema
├── orval.config.ts            # Code generation config
└── package.json
```

---

## 4.7 Alternative API Paradigms: GraphQL & tRPC

While OpenAPI with REST is the most widely adopted contract-first approach, two alternatives — GraphQL and tRPC — offer different tradeoffs worth understanding.

### When to Choose GraphQL

GraphQL shines when clients need flexible, nested data from multiple resources in a single request. Instead of the server defining fixed response shapes, the client queries exactly what it needs.

**Best for:**
- **Dashboard-heavy apps** where each view needs different slices of data
- **Mobile clients** with limited bandwidth (fewer round trips)
- **Rapid frontend iteration** without backend changes
- **Aggregating multiple data sources** (GraphQL federation)

**Tradeoffs:**
- More complex caching (no HTTP caching semantics)
- Harder to rate-limit (every query is different)
- Larger server-side complexity (resolvers, N+1 prevention with DataLoader)
- Query depth and cost analysis required to prevent abuse

### When to Choose tRPC

tRPC provides end-to-end type safety without a separate API specification language. Your backend functions become directly callable from the frontend with full TypeScript inference.

**Best for:**
- **Full-stack TypeScript monorepos** (Next.js + tRPC)
- **Internal tools** where client/server are maintained together
- **Rapid prototyping** with zero boilerplate
- **Teams prioritizing DX** over API portability

**Tradeoffs:**
- Ties frontend and backend to TypeScript
- No independent API contract for third-party consumers
- No auto-generated API documentation (no Swagger UI)
- Harder to version and evolve independently

### Decision Framework

| Criteria | REST + OpenAPI | GraphQL | tRPC |
|----------|----------------|---------|------|
| Public API / third-party consumers | ✅ Best | ✅ Good | ❌ Tight coupling |
| TypeScript monorepo | ✅ Good | ✅ Good | ✅ Best |
| Mobile clients | ✅ Good | ✅ Best (fewer trips) | ✅ Good |
| Caching simplicity | ✅ Best | ❌ Complex | ❌ Limited |
| Auto-generated docs | ✅ Swagger UI | ✅ GraphiQL | ❌ Manual |
| Learning curve | Low | Medium | Low |
| Backend language flexibility | ✅ Any | ✅ Any | ❌ TypeScript only |

Choose the paradigm that matches your team's constraints. The principles you learned in this chapter — contract-first thinking, schema design, code generation — apply equally to all three. Only the tooling changes.

---

## 🎯 Chapter 5 Exercises

### Exercise 1: Write an OpenAPI Spec (30 min)
Using the user stories from Chapter 4:

1. Create `api-spec.yaml` in your project
2. Define at least **3 endpoints** for your MVP
3. Include proper request/response schemas in `components`
4. Include at least one error response per endpoint
5. Validate your spec using [editor.swagger.io](https://editor.swagger.io)

### Exercise 2: Design a Database Schema (20 min)
1. Draw a Mermaid ER diagram for your project's data model
2. Include at least 3 entities with relationships
3. Define primary keys, foreign keys, and column types
4. Translate the diagram to a Prisma schema

### Exercise 3: Create a C4 Context Diagram (15 min)
1. Draw a System Context diagram showing your app, users, and external systems
2. Draw a Container diagram showing your tech stack
3. Annotate each container with the technology used

### Exercise 4: Generate Code from Your Spec (25 min)
1. Install Orval: `npm install -D orval`
2. Create `orval.config.ts`
3. Run `npx orval` to generate types and hooks
4. Import and use a generated hook in a React component
5. Verify TypeScript compiles without errors

---

## 📚 Chapter 5 Prompt Library

### Prompt 4.1: OpenAPI Spec Generator
```
Act as a Senior API Designer. Generate an OpenAPI 3.1 specification for my API.

Project: [PROJECT NAME]
Description: [2-3 SENTENCES]
Resources: [LIST - e.g., prompts, categories, tags, users]
Base path: /api/v1

For each resource include:
- GET /{resource} (list with pagination)
- GET /{resource}/{id} (get by ID)
- POST /{resource} (create)
- PATCH /{resource}/{id} (update)
- DELETE /{resource}/{id} (delete)

Output: Complete OpenAPI 3.1 YAML spec with:
- info, servers, paths
- Request/response schemas in components
- Proper status codes for success and errors
- Format: uuid for IDs, date-time for timestamps
- Pagination support with meta
```

### Prompt 4.2: Database Schema Designer
```
Act as a Senior Database Architect. Design a database schema for my application.

App: [PROJECT NAME]
Entities: [LIST - e.g., User, Prompt, Category, Tag]
Key relationships: [DESCRIBE - e.g., "A prompt belongs to one category and has many tags"]
Database: PostgreSQL (via Prisma)

Output:
1. Mermaid ER diagram (erDiagram syntax)
2. Prisma schema (all models with fields, types, relations, indexes)
3. Key design decisions with rationale
4. Index recommendations for common queries
```

### Prompt 4.3: C4 Diagram Generator
```
Act as a Software Architect. Generate C4 architecture diagrams for my project.

Project: [PROJECT NAME]
Description: [2-3 SENTENCES]
Users: [WHO USES IT?]
External systems: [LIST - e.g., Stripe, SendGrid, AWS S3]
Containers: [LIST - e.g., Next.js frontend, FastAPI backend, PostgreSQL database]

Output Mermaid C4 diagrams for:
1. System Context (C4Context)
2. Container (C4Container) - with technology labels
3. Key Components inside the API container (C4Component)

Include meaningful person/system titles and relationship descriptions.
```

### Prompt 4.4: Code Generation Setup
```
Act as a Senior DevOps Engineer. Set up code generation from my OpenAPI spec.

Framework: Next.js 14 with TypeScript
API client: Orval + React Query
OpenAPI spec location: ./api-spec.yaml

Generate:
1. orval.config.ts configuration file
2. package.json scripts for generation
3. Generated output folder structure
4. Example component using a generated hook
5. CI/CD check to validate spec on PR

Output: Complete setup instructions with file contents.
```

---

## ✅ Chapter 5 Completion Checklist

- [ ] Understand the contract-first development philosophy
- [ ] Written an OpenAPI 3.1 spec with at least 3 endpoints
- [ ] Designed a database schema with Mermaid ER diagram
- [ ] Created at least one C4 architecture diagram (Context or Container)
- [ ] Set up Orval code generation or an equivalent tool
- [ ] Generated type-safe API client from your spec
- [ ] Used a generated hook in a frontend component
- [ ] Saved all Chapter 4 prompts to your Prompt Library

---

## 🔗 Next Chapter

**Chapter 6: Building with AI Agents** — Put your blueprint and contracts to work. Use specialized AI agents (Architect, Frontend, Backend, Reviewer) in parallel to build your MVP feature-by-feature with type safety and automated testing.
