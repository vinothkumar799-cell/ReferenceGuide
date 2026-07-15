---
title: Database Optimization
subtitle: Indexing, Query Performance, and Connection Pooling
description: Speed up your database. Learn how indexes work (and when they backfire), read query execution plans, and configure connection pooling to handle thousands of simultaneous users.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapter 16 or 17 completed
  - Working database with data
learningObjectives:
  - Create and analyze database indexes using the book index analogy
  - Read query execution plans with EXPLAIN ANALYZE
  - Avoid common performance pitfalls (N+1 queries, full table scans)
  - Configure connection pooling for high-concurrency scenarios
  - Implement Redis caching to reduce database load
keyConcepts:
  - Database Indexing (B-Tree, Hash)
  - EXPLAIN ANALYZE & Query Plans
  - N+1 Query Problem
  - Connection Pooling
  - Redis Caching Layer
---

# Chapter 18: Database Optimization

## 18.1 The Library Analogy

Imagine a library with 100,000 books. You need to find a book called "JavaScript for Beginners."

**Without an index:** The librarian starts at shelf 1, reads every title, and works through all 100,000 books until they find yours. This is a **full table scan**.

**With an index:** You walk to the card catalog (index), look up "JavaScript for Beginners" alphabetically, and get the exact shelf location. You walk directly to the book. This takes seconds instead of hours.

## 18.2 How Indexes Work

An index is a separate data structure that stores a sorted copy of a column's values:

```sql
-- Create an index
CREATE INDEX idx_users_email ON users(email);
```

This creates a balanced tree (B-Tree) that looks like:

```
                  "f"@root
                 /        \
           "c"@node       "m"@node
          /      \        /      \
   "alice@..." "bob@..."   ...   ...
```

When you query `WHERE email = 'bob@...'`, PostgreSQL:
1. Starts at the root ("f")
2. Goes left (because "b" < "f")
3. Goes left again (because "b" < "c")
4. Found it!

This takes **log₂(n)** comparisons. For 1 million rows, that's about 20 comparisons instead of 1 million.

**The cost:** Every INSERT, UPDATE, and DELETE also needs to update the index. Too many indexes slow down writes. Benchmark says: index columns you query often, not every column.

**Types of indexes:**

| Type | Use Case |
|------|----------|
| B-Tree (default) | Equality and range queries (`=`, `<`, `>`, `BETWEEN`) |
| Hash | Equality queries only (`=`) — faster but can't sort |
| GIN | Full-text search, arrays, JSONB |
| GiST | Geometric data, full-text search |
| Composite | Queries that filter by multiple columns together |

## 18.3 EXPLAIN ANALYZE

`EXPLAIN ANALYZE` shows exactly how PostgreSQL executes a query:

```sql
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'alice@example.com';
```

Output:

```
Index Scan using idx_users_email on users  (cost=0.28..8.29 rows=1 width=72)
  Index Cond: ((email)::text = 'alice@example.com'::text)
  Execution Time: 0.042 ms
```

This tells you:
- It used an **Index Scan** (good — it used the index)
- Estimated vs. actual rows returned
- Execution time

**Common scan types:**

| Scan Type | Meaning | Good/Bad |
|-----------|---------|----------|
| `Index Scan` | Uses an index | ✅ Good |
| `Index Only Scan` | All needed data is in the index | ✅ Best |
| `Seq Scan` | Full table scan (reads every row) | ❌ Bad on large tables |
| `Bitmap Heap Scan` | Combines multiple indexes | ✅ OK |

**If you see a Seq Scan on a table with > 10,000 rows, you're missing an index.**

## 18.4 The N+1 Query Problem

The N+1 problem is the most common performance issue in database applications.

**The problem:**

```javascript
// 1 query to get users
const users = await db.users.find({});

// N queries to get orders for each user (N = number of users)
for (const user of users) {
  const orders = await db.orders.find({ user_id: user.id });
  user.orders = orders;
}
```

If you have 100 users, that's 1 + 100 = 101 queries. With 10,000 users, it's 10,001 queries.

**The fix — eager loading (one query with JOIN):**

```javascript
const users = await db.users.aggregate([
  {
    $lookup: {
      from: "orders",
      localField: "_id",
      foreignField: "user_id",
      as: "orders"
    }
  }
]);
```

Or in SQL:

```sql
SELECT * FROM users u
LEFT JOIN orders o ON u.id = o.user_id;
```

**How to spot N+1:** If your API takes exponentially longer as data grows, or you see hundreds of identical queries in your logs, you have N+1.

## 18.5 Connection Pooling

Every database connection consumes memory (~2-10MB). Opening a new connection for every request is slow and wasteful.

**Connection pooling** keeps a pool of reusable connections:

```
API Server ──┐
             ├── [Connection 1] ──┐
API Server ──┼── [Connection 2] ──┼── PostgreSQL
             ├── [Connection 3] ──┘
API Server ──┘
```

Instead of creating a new connection for each of 100 concurrent requests, the pool shares 10-20 connections.

**In Node.js with pg-pool:**

```javascript
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: 5432,
  database: 'myapp',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,          // Max connections in pool
  idleTimeoutMillis: 30000, // Close idle connections after 30s
  connectionTimeoutMillis: 2000, // Fail fast if no connection available
});

// Use it
const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
```

**With Prisma (automatically handled):**

```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
});

// Prisma manages connection pooling internally
const user = await prisma.user.findUnique({ where: { id: userId } });
```

## 18.6 Caching with Redis

The fastest database query is the one you don't make. Caching stores frequently accessed data in a fast, in-memory store (Redis).

**Cache-aside pattern:**

```javascript
async function getUser(id) {
  // 1. Try cache first
  const cached = await redis.get(`user:${id}`);
  if (cached) return JSON.parse(cached);

  // 2. Cache miss — query database
  const user = await db.users.findById(id);

  // 3. Store in cache with expiration
  await redis.set(`user:${id}`, JSON.stringify(user), 'EX', 300); // 5 minutes

  return user;
}
```

**When to cache:**

- API responses that are expensive to compute
- Frequently accessed data that doesn't change often (product catalog, user profiles)
- Session data
- Rate limiting counters

**When NOT to cache:**

- Data that changes every second (live stock prices)
- Data that must always be current (bank balances)
- Before you've measured that you actually need it (premature optimization)

**Cache invalidation is hard.** Set TTLs (time-to-live) aggressively. A 5-minute stale cache is usually fine. A 24-hour stale cache is not.

---

## Key Takeaways

- Indexes speed up reads at the cost of slower writes. Index columns used in WHERE clauses.
- Use `EXPLAIN ANALYZE` to see how queries are executed and spot missing indexes.
- N+1 queries happen when you loop over results and query individually — use JOINs or $lookup instead.
- Connection pooling reuses database connections instead of creating new ones for every request.
- Redis caching reduces database load for frequently accessed, slowly changing data.

## Common Pitfalls

- ❌ Indexing every column — each index slows down writes. Index only what you query.
- ❌ Not noticing N+1 queries until production — use Prisma's `include` or Mongoose's `populate`.
- ❌ Setting the connection pool too high — more connections than CPU cores causes contention.
- ❌ Caching without TTL — stale data lives forever.
- ❌ Premature optimization — don't add caching until you've measured a real performance problem.
