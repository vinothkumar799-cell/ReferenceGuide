---
title: Prisma ORM
category: Backend
difficulty: Intermediate
---

## What It Is

Prisma is a **type-safe database client** for Node.js and TypeScript. Instead of writing raw SQL or using a traditional ORM (like Sequelize or TypeORM) where you define models in code, Prisma uses a declarative **schema file** (`schema.prisma`) as the single source of truth for your database. From that schema, Prisma generates a fully typed client that gives you autocompletion, compile-time error checking, and intuitive query methods.

Prisma replaces the traditional ORM triad of *model definition → migration → query builder* with a streamlined three-step workflow:

1. **Define** your data model in `schema.prisma`
2. **Run** `prisma migrate dev` to apply changes to your database
3. **Use** `PrismaClient` in your application with full TypeScript safety

## Why It's Used in This Textbook

- **Chapter 5** (Server-Side Development) builds a notes API backed by PostgreSQL. Prisma handles schema definition, migrations, and all CRUD queries.
- The textbook's **theme of end-to-end type safety** depends on Prisma: types generated from the schema flow into Zod validators and API response types, eliminating mismatches between frontend expectations and database structure.
- **Relations** (one-to-many, many-to-many) are needed for features like tagging notes and assigning them to users. Prisma's relation API handles joins with minimal syntax.

## Key Concepts

### Schema Definition

The `schema.prisma` file defines data sources (database type), generators (client, zod, etc.), and models. Models map to database tables.

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  notes     Note[]
  createdAt DateTime @default(now())
}

model Note {
  id        String   @id @default(cuid())
  title     String
  content   String
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  tags      Tag[]
  createdAt DateTime @default(now())
}

model Tag {
  id    String @id @default(cuid())
  label String @unique
  notes Note[]
}
```

### Migrations

After editing the schema, run a migration to sync the database:

```bash
npx prisma migrate dev --name add-tags-model
```

This creates a SQL migration file in `prisma/migrations/`, applies it, and regenerates the client. In production, use `prisma migrate deploy` instead.

### CRUD Operations

PrismaClient exposes intuitive methods for every model.

```ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Create
const user = await prisma.user.create({
  data: { email: 'alice@example.com', name: 'Alice' },
})

// Read with filtering
const notes = await prisma.note.findMany({
  where: { author: { email: 'alice@example.com' } },
  include: { tags: true },
  orderBy: { createdAt: 'desc' },
})

// Update
await prisma.user.update({
  where: { id: user.id },
  data: { name: 'Alice Smith' },
})

// Delete
await prisma.note.delete({ where: { id: noteId } })
```

### Relations

Prisma supports **eager loading** (`include`), **lazy loading** (access relation properties as promises), and **nested mutations** (create a record together with its relations in one call).

```ts
// Nested create — user + notes in one transaction
const userWithNotes = await prisma.user.create({
  data: {
    email: 'bob@example.com',
    name: 'Bob',
    notes: {
      create: [
        { title: 'First note', content: 'Hello!' },
        { title: 'Second note', content: 'World!' },
      ],
    },
  },
  include: { notes: true },
})

// Filter by relation count
const usersWithManyNotes = await prisma.user.findMany({
  where: { notes: { some: { title: { contains: 'note' } } } },
})
```

### Raw Queries

For complex queries that the generated API cannot express (window functions, recursive CTEs, full-text search), Prisma provides `$queryRaw` and `$executeRaw`. These return plain rows without type safety — use template literals with parameter binding to prevent injection.

```ts
const result = await prisma.$queryRaw`
  SELECT id, title, ts_rank(to_tsvector('english', content), plainto_tsquery('english', ${searchTerm})) AS rank
  FROM "Note"
  WHERE to_tsvector('english', content) @@ plainto_tsquery('english', ${searchTerm})
  ORDER BY rank DESC
`
```

## Basic Usage Example

A full workflow: schema → migrate → CRUD in an Express route handler.

**Step 1: `prisma/schema.prisma`**

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

generator client {
  provider = "prisma-client-js"
}

model Task {
  id        Int      @id @default(autoincrement())
  title     String
  done      Boolean  @default(false)
  createdAt DateTime @default(now())
}
```

**Step 2: Apply migration**

```bash
npx prisma migrate dev --name init
```

**Step 3: Use in an Express app**

```ts
import express from 'express'
import { PrismaClient } from '@prisma/client'

const app = express()
const prisma = new PrismaClient()

app.use(express.json())

// List tasks
app.get('/tasks', async (req, res) => {
  const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' } })
  res.json(tasks)
})

// Create task
app.post('/tasks', async (req, res) => {
  const task = await prisma.task.create({ data: { title: req.body.title } })
  res.status(201).json(task)
})

// Toggle done
app.put('/tasks/:id', async (req, res) => {
  const task = await prisma.task.update({
    where: { id: Number(req.params.id) },
    data: { done: req.body.done },
  })
  res.json(task)
})

// Delete task
app.delete('/tasks/:id', async (req, res) => {
  await prisma.task.delete({ where: { id: Number(req.params.id) } })
  res.status(204).end()
})

app.listen(3000)
```

### Best Practices

- **Single PrismaClient instance**: create it once and reuse across your app. Use a singleton pattern or wire it into your framework's DI system.
- **Soft deletes**: add a `deletedAt DateTime?` field instead of hard-deleting rows. Filter with `where: { deletedAt: null }`.
- **Pagination**: use `skip`/`take` (offset) or cursor-based pagination with `cursor`/`take`/`skip: 1`.
- **Connection pooling**: for serverless environments, use `prisma $use` with a pooler like PgBouncer.

## Related Tools

- **Zod** (Ch 4, 5, 6) — `zod-prisma-types` can generate Zod schemas from Prisma models, creating a unified type layer.
- **FastAPI / Node.js** (Ch 5) — the API framework that consumes PrismaClient in route handlers.
- **OpenAPI 3.1** (Ch 4) — API contracts that define how Prisma data is exposed over HTTP; Prisma's generated types feed into response schemas.
- **React Hook Form** (Ch 6) — the frontend forms whose Zod schemas mirror Prisma models for consistent validation.
