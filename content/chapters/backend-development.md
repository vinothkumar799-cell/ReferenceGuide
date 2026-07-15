---
title: Backend Development with AI
subtitle: REST APIs, Databases, Auth & Observability
description: Implement production-grade backend systems using AI agents — REST APIs from OpenAPI contracts, PostgreSQL with Prisma ORM, JWT authentication, RBAC, Zod validation, Testcontainers integration tests, and OpenTelemetry instrumentation.
estimatedTime: "3-4 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-4 completed
  - Node.js 20+ installed
  - Docker Desktop installed and running
  - Basic SQL knowledge
  - Kilo Code or equivalent AI agent configured
learningObjectives:
  - Generate a REST API from an OpenAPI 3.1 contract using AI
  - Design and migrate a PostgreSQL schema with Prisma ORM
  - Implement JWT authentication with access and refresh tokens
  - Enforce role-based access control (RBAC) with middleware
  - Validate request/response payloads with Zod
  - Write integration tests with Testcontainers
  - Instrument the application with OpenTelemetry (logs, traces, metrics)
keyConcepts:
  - OpenAPI 3.1 Contract
  - Prisma ORM & Migrations
  - JWT Access + Refresh Token Rotation
  - Role-Based Access Control (RBAC)
  - Zod Schema Validation
  - Testcontainers for Integration Testing
  - OpenTelemetry (Logs, Traces, Metrics)
  - Three-Tier Architecture (Router → Service → Repository)
---

# Chapter 7: Backend Development with AI

## REST APIs, Databases, Auth & Observability

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Generate a REST API from an OpenAPI 3.1 contract using AI agents
- ✅ Design and migrate a PostgreSQL schema with Prisma ORM
- ✅ Implement JWT authentication with access + refresh token rotation
- ✅ Enforce role-based access control (RBAC) with middleware
- ✅ Validate request/response payloads with Zod
- ✅ Write integration tests with Testcontainers
- ✅ Instrument the application with OpenTelemetry (logs, traces, metrics)

---

### ⏱️ Time Estimate: 3-4 hours

### 📋 Prerequisites
- Chapters 1-4 completed
- Node.js 20+ installed and verified
- Docker Desktop installed and running
- Basic SQL knowledge (SELECT, JOIN, CREATE TABLE)
- Kilo Code or equivalent AI agent configured

---

## 5.1 The Backend AI Agent Mindset

A backend AI agent operates like a **line cook in a professional kitchen**:

```
┌──────────────────────────────────────────────────────────────────┐
│                      BACKEND AI AGENT = LINE COOK                │
├──────────────────┬────────────────────┬──────────────────────────┤
│   OPENAPI SPEC   │   PRISMA SCHEMA    │   MIDDLEWARE STACK       │
│   (Recipe Card)  │   (Ingredient Map) │   (Prep Station Setup)   │
│                  │                    │                          │
│  • Endpoints     │  • Models/Tables   │  • Auth guard            │
│  • Schemas       │  • Relations       │  • Validation            │
│  • Security      │  • Migrations      │  • Rate limiting         │
│  • Error codes   │  • Seed data       │  • Logging               │
└──────────────────┴────────────────────┴──────────────────────────┘
```

### The Three-Layer Architecture

| Layer | Directory | Responsibility | AI Prompt Prefix |
|-------|-----------|----------------|------------------|
| **Router** | `src/routes/` | HTTP handling, validation, response formatting | "Create router for..." |
| **Service** | `src/services/` | Business logic, orchestration | "Implement service that..." |
| **Repository** | `src/repositories/` | Database access, queries | "Write repository to..." |

### AI Agent Role: **Backend Engineer**
> *"I own the kitchen. Given an OpenAPI contract, I produce matching routes, services, repositories, database migrations, auth middleware, validation schemas, and integration tests — all wired together and instrumented."*

---

## 5.2 Starting from an OpenAPI Contract

The **OpenAPI 3.1 specification** is the contract between frontend and backend. Never write a route without looking at the spec first.

### Example `openapi.yaml`

```yaml
openapi: 3.1.0
info:
  title: Task Manager API
  version: 1.0.0
paths:
  /tasks:
    get:
      summary: List all tasks
      security:
        - bearerAuth: []
      parameters:
        - name: status
          in: query
          schema:
            type: string
            enum: [pending, in_progress, done]
      responses:
        '200':
          description: Paginated list of tasks
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Task'
                  meta:
                    $ref: '#/components/schemas/PaginationMeta'
    post:
      summary: Create a new task
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateTaskInput'
      responses:
        '201':
          description: Task created
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  schemas:
    Task:
      type: object
      required: [id, title, status, createdAt]
      properties:
        id: { type: string, format: uuid }
        title: { type: string, minLength: 1, maxLength: 200 }
        status: { type: string, enum: [pending, in_progress, done] }
        createdAt: { type: string, format: date-time }
    CreateTaskInput:
      type: object
      required: [title]
      properties:
        title: { type: string, minLength: 1, maxLength: 200 }
        description: { type: string, maxLength: 2000 }
```

### The AI Prompt

> **Prompt 5.1: From OpenAPI to Implementation**
> ```
> Act as a Senior Backend Engineer. I have this OpenAPI 3.1 spec (paste above).
> Generate a complete Express.js + TypeScript backend with:
> - Prisma schema matching the spec models
> - Router layer with Zod validation per endpoint
> - Service layer with business logic
> - Repository layer with Prisma queries
> - JWT auth middleware (access token in Authorization header)
> - RBAC middleware supporting roles: admin, user
> - OpenTelemetry instrumentation setup
> - Testcontainers-based integration test for the POST /tasks endpoint
> Project structure:
> src/
>   routes/
>   services/
>   repositories/
>   middleware/
>   schemas/   (Zod)
>   lib/       (prisma, otel, config)
> tests/
> Output: Complete files with imports, types, and error handling.
> ```

---

## 5.3 PostgreSQL + Prisma ORM

### Schema Design with AI

Provide the AI agent with your requirements and let it generate the Prisma schema:

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  role      Role     @default(USER)
  tasks     Task[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role {
  ADMIN
  USER
}

model Task {
  id          String   @id @default(uuid())
  title       String
  description String?
  status      Status   @default(PENDING)
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId, status])
}

enum Status {
  PENDING
  IN_PROGRESS
  DONE
}
```

### Running Migrations

```bash
# Generate migration from schema changes
npx prisma migrate dev --name add_task_model

# Apply to production
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Open Prisma Studio (GUI)
npx prisma studio
```

### AI for Migration Troubleshooting

```
Prompt: I got this Prisma migration error: [paste error].
Explain the root cause, show the fix, and give me the corrected migration SQL.
```

### Best Practices for AI-Generated Schemas

| Rule | Why | How to Prompt |
|------|-----|---------------|
| **Always add indexes** | Query performance for filtered/sorted columns | "Add @@index for all foreign keys and frequently queried columns" |
| **Use enums for fixed values** | Type safety, readable queries | "Use Prisma enum for status, role fields" |
| **Soft deletes** | Data recovery, audit trails | "Add deletedAt nullable DateTime to Task, filter where deletedAt IS NULL in queries" |
| **Relation onDelete behavior** | Prevent orphaned records | "Cascade delete tasks when user is deleted" |

---

## 5.4 JWT Authentication + Refresh Tokens

### Token Flow

```
┌──────────┐          ┌──────────────┐          ┌──────────┐
│  CLIENT  │          │   BACKEND    │          │   DB     │
└────┬─────┘          └──────┬───────┘          └────┬─────┘
     │                       │                       │
     │  POST /auth/login     │                       │
     │  { email, password }  │                       │
     │──────────────────────►│                       │
     │                       │── SELECT user ───────►│
     │                       │◄── user row ──────────│
     │                       │                       │
     │                       │  Verify bcrypt hash   │
     │                       │                       │
     │  { accessToken,       │                       │
     │    refreshToken }     │                       │
     │◄──────────────────────│                       │
     │                       │                       │
     │  GET /tasks           │                       │
     │  Authorization:       │                       │
     │  Bearer <accessToken> │                       │
     │──────────────────────►│                       │
     │                       │── Verify JWT ─────────│
     │                       │── Check role ─────────│
     │                       │── Query tasks ───────►│
     │◄── { data: [...] } ──│◄── results ───────────│
     │                       │                       │
```

### Implementation Prompt

```
Act as a Senior Backend Engineer. Implement JWT authentication with refresh token rotation for Express.js + Prisma.

Requirements:
- POST /auth/register → hash password with bcrypt, create user, return tokens
- POST /auth/login → verify credentials, return accessToken (15 min) + refreshToken (7 days)
- POST /auth/refresh → accept refreshToken, rotate (invalidate old, issue new pair)
- POST /auth/logout → invalidate refreshToken in DB
- Access token payload: { sub: userId, role: Role }
- Refresh token stored hashed in RefreshToken table
- Token rotation prevents replay attacks

Middleare:
- authenticate: verify accessToken, attach req.user
- authorize(...roles): check req.user.role against allowed roles

Output: Complete middleware/auth.ts, services/auth.ts, routes/auth.ts, schemas/auth.ts, and integration tests.
```

### Refresh Token Rotation Explained

```
Standard Flow (vulnerable to replay):
  Client A  →  refreshToken: abc  →  Server  →  new tokens: xyz, abc (reused)
  Attacker  →  refreshToken: abc  →  Server  →  new tokens: def, abc (both work!)

Rotation Flow (secure):
  Client A  →  refreshToken: abc  →  Server  →  new tokens: xyz, def (abc invalidated)
  Attacker  →  refreshToken: abc  →  Server  →  REJECT (abc already used!)
```

| Concept | Access Token | Refresh Token |
|---------|-------------|---------------|
| **Lifetime** | 15 minutes | 7 days |
| **Stored** | Memory (client) | DB (hashed) + HTTP-only cookie |
| **Revocable** | No (stateless JWT) | Yes (delete from DB) |
| **Rotation** | No | Yes (old invalidated on refresh) |

---

## 5.5 Role-Based Access Control (RBAC)

### Middleware Chain

```typescript
// src/middleware/rbac.ts
import { Role } from '@prisma/client'
import { Request, Response, NextFunction } from 'express'

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' })
    }
    next()
  }
}
```

### Route Wiring

```typescript
// src/routes/tasks.ts
router.get('/tasks',
  authenticate,
  authorize('ADMIN', 'USER'),
  taskController.list
)

router.delete('/tasks/:id',
  authenticate,
  authorize('ADMIN'),    // only admins can delete
  taskController.remove
)

router.patch('/users/:id/role',
  authenticate,
  authorize('ADMIN'),    // only admins can change roles
  userController.updateRole
)
```

### AI Prompt for RBAC

```
Given this route file and Prisma schema, add RBAC middleware that:
1. Reads the user's role from the JWT payload
2. Checks against allowed roles per route
3. Returns 403 with JSON error for unauthorized access
4. Is type-safe (role values come from Prisma enum)
Generate the middleware and updated route files.
```

---

## 5.6 Zod Validation

### Schema Definition

```typescript
// src/schemas/task.ts
import { z } from 'zod'

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    description: z.string().max(2000).optional(),
  }),
})

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(2000).optional(),
    status: z.enum(['PENDING', 'IN_PROGRESS', 'DONE']).optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
})

export const listTasksSchema = z.object({
  query: z.object({
    status: z.enum(['PENDING', 'IN_PROGRESS', 'DONE']).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
})
```

### Validation Middleware

```typescript
// src/middleware/validate.ts
import { AnyZodObject, ZodError } from 'zod'
import { Request, Response, NextFunction } from 'express'

export function validate(schema: AnyZodObject) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      })
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors.map(e => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        })
      }
      next(error)
    }
  }
}
```

### AI Prompt for Validation

```
Take this OpenAPI spec schema for CreateTaskInput and generate:
1. A Zod schema that enforces all constraints (minLength, maxLength, required)
2. A validation middleware that wraps the schema
3. Unit tests for: valid input, missing required fields, exceeding maxLength
Use zod for Express.js integration.
```

---

## 5.7 Integration Tests with Testcontainers

### Why Testcontainers?

Testcontainers spins up **real PostgreSQL (or any service) in Docker** for each test run — no mocking, no in-memory databases, no test-specific configs.

```
┌─────────────────────────────────────────────────────────────┐
│                     TEST SUITE                               │
│                                                              │
│  ┌─────────────┐    ┌──────────────────┐                    │
│  │  Vitest      │    │  PostgreSQL      │  (Docker)          │
│  │  Runner      │    │  Container       │                    │
│  │              │    │                  │                    │
│  │  test 1 ─────┼───►│  CREATE TABLE    │                    │
│  │              │    │  INSERT seed     │                    │
│  │  test 1 ◄────┼───►│  SELECT result   │                    │
│  │              │    │  DROP (cleanup)  │                    │
│  │  test 2 ─────┼───►│  fresh DB state  │                    │
│  └─────────────┘    └──────────────────┘                    │
└─────────────────────────────────────────────────────────────┘
```

### Setup

```typescript
// tests/setup.ts
import { PostgreSqlContainer } from '@testcontainers/postgresql'
import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'

let container: PostgreSqlContainer
let prisma: PrismaClient

beforeAll(async () => {
  container = await new PostgreSqlContainer()
    .withDatabase('testdb')
    .start()

  process.env.DATABASE_URL = container.getConnectionUri()

  // Run migrations on test database
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: container.getConnectionUri() },
  })

  prisma = new PrismaClient()
  await prisma.$connect()
})

afterAll(async () => {
  await prisma.$disconnect()
  await container.stop()
})
```

### Writing Tests

```typescript
// tests/routes/tasks.test.ts
import { describe, it, expect, beforeAll } from 'vitest'
import request from 'supertest'
import { app } from '../../src/app'

describe('POST /api/tasks', () => {
  it('creates a task for authenticated user', async () => {
    // Arrange
    const token = await getAuthToken() // helper that registers + logs in

    // Act
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Write integration tests' })

    // Assert
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({
      title: 'Write integration tests',
      status: 'PENDING',
    })
    expect(res.body.data.id).toBeDefined()
    expect(res.body.data.createdAt).toBeDefined()
  })

  it('returns 401 without auth token', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Hacked task' })

    expect(res.status).toBe(401)
  })

  it('returns 400 for invalid payload', async () => {
    const token = await getAuthToken()

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({}) // missing title

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Validation failed')
  })
})
```

### AI Prompt for Test Generation

```
Generate integration tests with Vitest + supertest + Testcontainers for these endpoints:
[paste route file]

For each endpoint test:
- Happy path (200/201)
- Validation error (400)
- Unauthorized (401, no token)
- Forbidden (403, wrong role)
- Not found (404)

Use the test setup template with PostgreSqlContainer and Prisma.
```

---

## 5.8 OpenTelemetry Instrumentation

### The Three Pillars of Observability

| Pillar | What | Tool |
|--------|------|------|
| **Logs** | Detailed event records | Pino + OTel transport |
| **Traces** | Request flow across services | @opentelemetry/instrumentation-http |
| **Metrics** | Aggregated counts, latencies | @opentelemetry/metrics |

### Setup

```typescript
// src/lib/telemetry.ts
import { NodeSDK } from '@opentelemetry/sdk-node'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http'
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics'

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces',
  }),
  metricReader: new PeriodicExportingMetricReader({
    exporter: new OTLPMetricExporter({
      url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/metrics',
    }),
    exportIntervalMillis: 5000,
  }),
  instrumentations: [getNodeAutoInstrumentations()],
})

sdk.start()
```

### Custom Instrumentation

```typescript
// src/middleware/request-logger.ts
import { trace, SpanStatusCode } from '@opentelemetry/api'
import pino from 'pino'

const logger = pino({
  transport: {
    target: '@opentelemetry/pino-transport',
  },
})

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const span = trace.getActiveSpan()
  const start = Date.now()

  res.on('finish', () => {
    const duration = Date.now() - start

    span?.setAttributes({
      'http.method': req.method,
      'http.route': req.route?.path,
      'http.status_code': res.statusCode,
      'http.duration_ms': duration,
    })

    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration,
      userId: req.user?.id,
    })
  })

  next()
}
```

### AI Prompt for Observability

```
Instrument this Express.js backend with OpenTelemetry.

Requirements:
- Auto-instrument HTTP requests, database calls
- Custom span for each route handler with route name, status code, duration
- Export traces to OTLP endpoint (configurable via env)
- Export metrics: request count, error rate, p50/p95/p99 latency
- Structured JSON logging with pino, correlated with trace IDs
- Graceful shutdown (SDK shutdown on SIGTERM/SIGINT)

Generate: src/lib/telemetry.ts, middleware/request-logger.ts, and update app.ts entry point.
```

---

## 5.9 Putting It All Together

### Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── tasks.ts
│   │   └── users.ts
│   ├── services/
│   │   ├── auth.ts
│   │   ├── task.ts
│   │   └── user.ts
│   ├── repositories/
│   │   ├── task.ts
│   │   └── user.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── rbac.ts
│   │   ├── validate.ts
│   │   └── error-handler.ts
│   ├── schemas/
│   │   ├── auth.ts
│   │   └── task.ts
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── telemetry.ts
│   │   └── config.ts
│   └── app.ts
├── tests/
│   ├── setup.ts
│   └── routes/
│       ├── auth.test.ts
│       └── tasks.test.ts
├── openapi.yaml
├── package.json
├── tsconfig.json
└── Dockerfile
```

### AI Agent Workflow Recap

```
Step 1:  Architect Agent
         └── Produces OpenAPI spec, DB schema, ADR

Step 2:  Backend Engineer Agent
         ├── Generates Prisma schema + migrations
         ├── Implements routes, services, repositories
         ├── Adds auth + RBAC middleware
         ├── Adds Zod validation
         └── Writes integration tests with Testcontainers

Step 3:  Reviewer / QA Agent
         ├── Security audit (SQL injection, JWT best practices)
         ├── Performance check (N+1 queries, indexing)
         └── Test coverage report

Step 4:  Backend Engineer Agent (iteration)
         └── Fixes issues, adds observability
```

---

## 🎯 Chapter 6 Exercises

### Exercise 1: OpenAPI-to-Backend (40 min)

1. Write a simple OpenAPI 3.1 spec for a **notes API**: `GET /notes`, `POST /notes`, `DELETE /notes/:id`
2. Prompt the AI agent: *"Generate the complete Express.js backend from this OpenAPI spec. Include Prisma schema, Zod validation, integration tests with Testcontainers."*
3. Run `npm run dev` and test with curl:
   ```bash
   curl -X POST http://localhost:3000/api/notes \
     -H "Content-Type: application/json" \
     -d '{"title": "Test note", "content": "Hello from curl"}'
   ```

### Exercise 2: Add Authentication (30 min)

Extend the notes API with auth:
1. Prompt: *"Add JWT auth to the notes API. Register, login, refresh token rotation. Protect POST and DELETE with authenticate middleware."*
2. Test the full flow: register → login → create note → refresh → delete note

### Exercise 3: Implement RBAC (20 min)

1. Add a `PREMIUM` role
2. Premium users can create unlimited notes; free users are limited to 5
3. Prompt: *"Add role-based access control to the notes API. Premium users: unlimited notes. Free users: max 5 notes. Return 403 with clear message when limit exceeded."*

### Exercise 4: Add Observability (20 min)

1. Instrument the notes API with OpenTelemetry
2. Start a local OTel collector (Docker):
   ```bash
   docker run -p 4318:4318 -p 55681:55681 otel/opentelemetry-collector:latest
   ```
3. Prompt: *"Instrument the notes API with OpenTelemetry. Export traces and metrics to local OTLP endpoint. Pino logging with trace ID correlation."*
4. Verify traces appear by hitting endpoints and checking collector logs

---

## 📚 Chapter 6 Prompt Library

### Prompt 5.2: OpenAPI-to-Backend Generator
```
Act as a Senior Backend Engineer implementing from an OpenAPI 3.1 spec.

OpenAPI contract:
[paste full YAML or JSON]

Stack: Express.js, TypeScript, Prisma (PostgreSQL), Zod, Vitest, Testcontainers
Architecture: Router → Service → Repository pattern

Generate:
1. src/routes/ with validation middleware per endpoint
2. src/services/ with business logic
3. src/repositories/ with Prisma queries
4. src/schemas/ with Zod schemas matching OpenAPI schemas
5. src/middleware/auth.ts (JWT verify)
6. src/middleware/rbac.ts (role check)
7. prisma/schema.prisma matching data models
8. tests/ with Testcontainers setup
9. All imports, types, error handling, and async wrapper

Output: Complete file contents for each file.
```

### Prompt 5.3: Database Migration Doctor
```
I ran `npx prisma migrate dev` and got this error:
[paste error output]

Diagnose the issue and provide:
1. Root cause (1-2 sentences)
2. Fixed schema or migration SQL
3. Rollback strategy if migration was partially applied
4. Verification steps to confirm the fix
```

### Prompt 5.4: Integration Test Suite
```
Generate a complete integration test suite for these endpoints:
[paste route or OpenAPI spec]

Use Vitest + supertest + @testcontainers/postgresql.

For each endpoint, test:
- Happy path with valid auth and payload
- 400 with invalid payload (each validation rule)
- 401 without auth token
- 401 with expired/invalid token
- 403 with insufficient role
- 404 for non-existent resource
- Edge case: duplicate creation, concurrent requests
- Teardown: clean database between test files

Include: test setup, helpers (getAuthToken, createTestUser), and per-route test files.
```

### Prompt 5.5: N+1 Query Detective
```
Review these Prisma repository functions for N+1 query problems:
[paste repository code]

For each issue detected:
1. Show the problematic query pattern
2. Explain why it's N+1
3. Provide corrected code using include/select/raw queries
4. Add appropriate @@index if missing

Also generate a test that asserts query count stays below threshold (use prisma.$on beforeQuery).
```

---

## ✅ Chapter 6 Completion Checklist

- [ ] Generated backend from an OpenAPI 3.1 contract using AI agent
- [ ] Designed Prisma schema and ran migrations
- [ ] Implemented JWT auth with access + refresh token rotation
- [ ] Added RBAC middleware (ADMIN, USER roles)
- [ ] Validated all request inputs with Zod
- [ ] Wrote integration tests with Testcontainers (real PostgreSQL)
- [ ] Instrumented app with OpenTelemetry (traces + metrics + logs)
- [ ] All tests pass (`npm test`)
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] Saved Chapter 5 prompts to your prompt library

---

## 🔗 Next Chapter

**Chapter 7: Frontend Development with AI** — Build a production-grade React frontend with Next.js 14 App Router, Server Components, TanStack Query, React Hook Form + Zod, shadcn/ui, WCAG 2.1 AA accessibility, Core Web Vitals optimization, and Playwright E2E testing.
