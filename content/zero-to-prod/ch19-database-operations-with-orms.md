---
title: Database Operations with ORMs
subtitle: Prisma, Mongoose, and Type-Safe CRUD
description: Stop writing raw SQL. Use Prisma (for PostgreSQL) and Mongoose (for MongoDB) to interact with your database using familiar programming language constructs. Learn migrations, seeding, and type-safe queries.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 16-17 completed
  - Backend API experience
learningObjectives:
  - Understand what an ORM is using the translator analogy
  - Set up Prisma with PostgreSQL and run migrations
  - Perform CRUD operations using Prisma Client
  - Define Mongoose schemas and models for MongoDB
  - Write type-safe database queries
keyConcepts:
  - Object-Relational Mapping (ORM)
  - Prisma ORM
  - Mongoose ODM
  - Schema Definitions & Models
  - CRUD Operations
  - Type-Safe Queries
---

# Chapter 19: Database Operations with ORMs

## 19.1 The Translator Analogy

Imagine you speak English and need to communicate with someone who only speaks French. You hire a **translator** (the ORM).

- You say: "Find the user with email alice@example.com"
- The translator says to PostgreSQL: `SELECT * FROM users WHERE email = 'alice@example.com'`
- PostgreSQL gives the translator the result
- The translator gives you a JavaScript object: `{ id: 1, name: 'Alice', email: '...' }`

An ORM (Object-Relational Mapper) translates between your programming language (JavaScript) and your database (PostgreSQL). You work with objects and methods instead of raw SQL.

**Why use an ORM:**

1. **Type safety** — Your IDE knows the shape of your data
2. **No SQL injection** — ORMs use parameterized queries automatically
3. **Migrations** — Schema changes are version-controlled and repeatable
4. **Productivity** — Write less code for common operations
5. **Portability** — Switch databases without rewriting queries

## 19.2 Prisma with PostgreSQL

Prisma is the most popular ORM for Node.js and TypeScript. It provides auto-generated, type-safe database queries.

**Setup:**

```bash
npm install @prisma/client
npx prisma init
```

This creates a `prisma/schema.prisma` file:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**Defining models:**

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  role      String   @default("user")
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  Int
  createdAt DateTime @default(now())
}
```

**Running migrations:**

```bash
npx prisma migrate dev --name init
```

This creates the actual PostgreSQL tables and generates the Prisma Client.

**CRUD with Prisma Client:**

```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// CREATE
const user = await prisma.user.create({
  data: {
    email: 'alice@example.com',
    name: 'Alice',
  },
});

// READ (single)
const user = await prisma.user.findUnique({
  where: { email: 'alice@example.com' },
});

// READ (multiple with filters)
const users = await prisma.user.findMany({
  where: { role: 'user' },
  orderBy: { name: 'asc' },
  take: 10,
  skip: 0,
});

// READ with relations (solves N+1)
const userWithPosts = await prisma.user.findUnique({
  where: { id: 1 },
  include: { posts: true },
});

// UPDATE
const updated = await prisma.user.update({
  where: { id: 1 },
  data: { name: 'Alice Updated' },
});

// UPSERT (insert or update)
const user = await prisma.user.upsert({
  where: { email: 'alice@example.com' },
  update: { name: 'Alice' },
  create: { email: 'alice@example.com', name: 'Alice' },
});

// DELETE
await prisma.user.delete({
  where: { id: 1 },
});

// DELETE multiple
await prisma.user.deleteMany({
  where: { role: 'inactive' },
});
```

All Prisma queries are **fully typed** — if you access `user.nonExistentField`, TypeScript will error immediately.

## 19.3 Mongoose with MongoDB

Mongoose is the most popular ODM (Object Document Mapper) for MongoDB. It provides schema validation and a structured way to work with documents.

**Setup:**

```bash
npm install mongoose
```

**Defining a schema:**

```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  posts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
}, {
  timestamps: true, // Adds createdAt and updatedAt automatically
});

const User = mongoose.model('User', userSchema);
```

**CRUD with Mongoose:**

```javascript
// CREATE
const user = await User.create({
  email: 'alice@example.com',
  name: 'Alice',
});

// READ (single)
const user = await User.findOne({ email: 'alice@example.com' });

// READ (multiple)
const users = await User.find({ role: 'user' })
  .sort({ name: 1 })
  .limit(10)
  .select('name email');

// READ with populated relations (solves N+1)
const userWithPosts = await User.findById(userId).populate('posts');

// UPDATE
const updated = await User.findByIdAndUpdate(
  userId,
  { name: 'Alice Updated' },
  { new: true } // Return the updated document
);

// DELETE
await User.findByIdAndDelete(userId);

// DELETE multiple
await User.deleteMany({ role: 'inactive' });
```

## 19.4 Type Safety Comparison

**Without an ORM:**

```javascript
const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
// rows[0].name — TypeScript doesn't know this shape
```

**With Prisma:**

```typescript
const user = await prisma.user.findUnique({ where: { id } });
// user.name — TypeScript knows this is string | null
// user.nonExistent — TypeScript errors immediately
```

**With Mongoose (using TypeScript):**

```typescript
interface IUser {
  name: string;
  email: string;
  role: 'user' | 'admin';
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
});

const User = model<IUser>('User', userSchema);
// User.findOne() returns IUser | null — fully typed
```

## 19.5 Which ORM Should You Use?

| ORM | Database | Type Safety | Migrations | Learning Curve |
|-----|----------|-------------|------------|----------------|
| Prisma | PostgreSQL, MySQL, SQLite | ✅ Excellent | ✅ Built-in | Moderate |
| Mongoose | MongoDB | ✅ Good (with TypeScript) | ❌ Manual | Low |
| Drizzle | PostgreSQL, MySQL, SQLite | ✅ Excellent | ✅ Built-in | Moderate |
| TypeORM | PostgreSQL, MySQL, SQLite | ✅ Good | ✅ Built-in | High |

**Recommendation:** Use **Prisma** for PostgreSQL and **Mongoose** for MongoDB. They're the most widely adopted and have the largest communities.

---

## Key Takeaways

- ORMs translate between your code and the database — no raw SQL needed.
- Prisma provides type-safe queries and auto-generated migrations for PostgreSQL.
- Mongoose provides schema validation and easy CRUD for MongoDB.
- ORMs automatically prevent SQL injection by using parameterized queries.
- Eager loading (`include` in Prisma, `populate` in Mongoose) solves the N+1 query problem.

## Common Pitfalls

- ❌ Using `findMany()` without filters or pagination — fetches all rows, OOM on large tables.
- ❌ Forgetting `await` on ORM queries — the promise starts but never resolves properly.
- ❌ Not using transactions for multi-step operations — partial failures leave inconsistent data.
- ❌ Mixing ORM queries with raw SQL — the ORM loses track of your schema.
- ❌ Putting database credentials in your code — always use environment variables.
