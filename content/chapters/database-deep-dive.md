---
title: Database & Data Deep Dive
subtitle: Modeling, Indexing, Query Optimization, and NoSQL
description: Go beyond basic CRUD. Master data modeling, normalization, indexing strategies, and query optimization. Explore NoSQL document stores, Redis data structures, and vector databases. Learn migration patterns, backup strategies, and data integrity.
estimatedTime: "3-4 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-5 completed
  - Basic Prisma/PostgreSQL familiarity
learningObjectives:
  - Design normalized schemas and know when to denormalize
  - Choose and optimize indexes using EXPLAIN ANALYZE
  - Write efficient queries and avoid N+1 problems
  - Model data for MongoDB document stores
  - Use Redis data structures for caching and real-time features
  - Design and run database migrations safely
keyConcepts:
  - Data Modeling & Normalization
  - Indexing Strategies (B-tree, GiST, GIN)
  - Query Execution & EXPLAIN ANALYZE
  - N+1 Query Problem
  - NoSQL Document Modeling
  - Redis Data Structures
  - Vector Databases (pgvector)
  - Schema Migrations & Rollbacks
  - Backup & Point-in-Time Recovery
---

# Chapter 19: Database & Data Deep Dive

## Modeling, Indexing, Query Optimization, and NoSQL

---

### Learning Objectives

By the end of this chapter, you will be able to:
- Design normalized schemas and know when to denormalize
- Choose and optimize indexes using EXPLAIN ANALYZE
- Write efficient queries and avoid N+1 problems
- Model data for MongoDB document stores
- Use Redis data structures for caching and real-time features
- Design and run database migrations safely

---

### Time Estimate: 3-4 hours

### Prerequisites
- Chapters 1-5 completed
- Basic familiarity with Prisma and PostgreSQL
- Docker installed (for running databases locally)

---

## 16.1 Data Modeling & Normalization

Data modeling is the foundation of your application. A well-designed schema makes queries fast and simple.

### The Three Normal Forms

**First Normal Form (1NF):** Each column contains atomic values. No repeating groups.

```
Bad:  user | phone_numbers
        1  | "555-0101, 555-0102"

Good: user | phone_number
        1   | 555-0101
        1   | 555-0102
```

**Second Normal Form (2NF):** 1NF + every non-key column depends on the entire primary key.

**Third Normal Form (3NF):** 2NF + no transitive dependencies.

```
Bad:  order_id | customer_id | customer_name | customer_email
        100    | 42          | "Alice"       | "alice@x.com"

Good: order_id | customer_id
        100    | 42

      customer_id | name    | email
        42        | "Alice" | "alice@x.com"
```

### When to Denormalize

Normalization reduces redundancy, but joins are expensive at scale. Denormalize when:

| When to Denormalize | Example |
|---------------------|---------|
| Read-heavy workload | Store `author_name` directly on `post` instead of joining |
| High-traffic dashboard | Pre-compute aggregates in a summary table |
| Real-time features | Embed recent activity data in user documents |
| Time-series data | Store hourly rollups instead of raw events |

### Prisma Schema Example

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  posts     Post[]
  profile   Profile?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        String   @id @default(cuid())
  title     String
  content   String
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
  tags      Tag[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([authorId])
  @@index([published, createdAt])
}

model Tag {
  id    String @id @default(cuid())
  name  String @unique
  posts Post[]
}

model Profile {
  id        String @id @default(cuid())
  bio       String
  avatarUrl String?
  userId    String @unique
  user      User   @relation(fields: [userId], references: [id])
}
```

### Prompting Your AI Agent

```
I need to design a database schema for [describe your app]. Generate:

1. A Prisma schema with proper relations (1:1, 1:N, M:N)
2. Appropriate indexes on foreign keys and frequently queried columns
3. @unique constraints where applicable
4. Explanation of why each relation type was chosen

The app has: [list entities and relationships]
```

---

## 16.2 Indexing Strategies

Indexes make reads fast at the cost of slower writes and more storage. Choose wisely.

### Index Types in PostgreSQL

| Index Type | Best For | Example |
|------------|----------|---------|
| B-tree (default) | Equality and range queries | `WHERE id = 5`, `WHERE age > 18` |
| Hash | Equality queries only | `WHERE status = 'active'` |
| GiST | Full-text search, geometry | `WHERE content @@ to_tsquery('cats')` |
| GIN | Array/JSON containment | `WHERE tags @> ['typescript']` |
| BRIN | Large, sorted tables | Time-series data, append-heavy tables |
| IVFFlat | Vector similarity search | `WHERE embedding <=> query_vec` |

### B-Tree Indexes in Practice

```sql
-- Single-column index
CREATE INDEX idx_posts_published ON posts (published);

-- Composite index (order matters!)
CREATE INDEX idx_posts_author_date ON posts (author_id, created_at DESC);

-- Partial index (only index active users)
CREATE INDEX idx_users_active ON users (last_login)
  WHERE status = 'active';

-- Unique index (enforces uniqueness)
CREATE UNIQUE INDEX idx_users_email ON users (email);
```

### Index Column Order

For composite indexes, put the most selective column first:

```prisma
-- Good: status has few values, createdAt is highly selective
@@index([status, createdAt])

-- Query this supports:
WHERE status = 'active' AND createdAt > '2024-01-01'
WHERE status = 'active'  -- Still efficient (prefix)
WHERE status = 'active' ORDER BY createdAt -- Already sorted!
```

### When NOT to Index

- Tables with fewer than 1000 rows (sequential scan is faster)
- Columns with very few distinct values (boolean, enum with 2-3 values)
- Columns rarely used in WHERE, JOIN, or ORDER BY
- Tables with heavy write volume (each write updates the index)

### Prompting Your AI Agent

```
Analyze my database queries and suggest indexes. Here's my Prisma schema:

[paste schema]

Here are the most frequent queries:
1. [query 1 with WHERE/JOIN/ORDER BY]
2. [query 2 with WHERE/JOIN/ORDER BY]
3. [query 3 with WHERE/JOIN/ORDER BY]

Suggest:
- Which columns to index
- Whether to use composite or single-column indexes
- Column order for composite indexes
- Any partial indexes that would help
```

---

## 16.3 Query Optimization with EXPLAIN ANALYZE

`EXPLAIN ANALYZE` shows how PostgreSQL executes a query, revealing slow spots.

### Reading an EXPLAIN ANALYZE Output

```sql
EXPLAIN ANALYZE
SELECT p.*, u.name
FROM posts p
JOIN users u ON u.id = p.author_id
WHERE p.published = true
  AND p.created_at > '2024-01-01'
ORDER BY p.created_at DESC
LIMIT 20;
```

```
Limit  (cost=12.34..45.67 rows=20 width=128)
  ->  Nested Loop  (cost=12.34..567.89 rows=150 width=128)
        ->  Index Scan Backward using idx_posts_pub_date on posts p
              (cost=4.56..123.45 rows=150 width=96)
              Index Cond: (published = true)
              Filter: (created_at > '2024-01-01')
        ->  Memoize  (cost=7.78..8.80 rows=1 width=32)
              ->  Index Scan using users_pkey on users u
                    (cost=7.78..8.79 rows=1 width=32)
                    Index Cond: (id = p.author_id)
```

### What to Look For

| Red Flag | Meaning | Fix |
|----------|---------|-----|
| `Seq Scan on large_table` | Full table scan | Add index |
| `rows=1` vs actual `rows=1000` | Bad estimate | Update statistics (`ANALYZE`) |
| `Sort` on large result | No index for ORDER BY | Add matching index |
| `Nested Loop` with many rows | Should use Hash Join | Increase work_mem, rewrite query |
| `Filter` after Index Scan | Index doesn't cover all conditions | Add composite index |

### Common Optimization Patterns

```sql
-- Slow: Sequential scan
SELECT * FROM orders WHERE total > 100;

-- Fast: Index scan
CREATE INDEX idx_orders_total ON orders (total);
-- Run the same query again.

-- Slow: Sorting without index
SELECT * FROM posts ORDER BY created_at DESC;

-- Fast: Index provides sorted order
CREATE INDEX idx_posts_created ON posts (created_at DESC);
```

### The N+1 Problem

This is the most common database performance bug.

```typescript
// BAD: N+1 queries - 1 for posts + N for authors
const posts = await prisma.post.findMany();
for (const post of posts) {
  const author = await prisma.user.findUnique({
    where: { id: post.authorId },
  });
}

// GOOD: Single query with join
const posts = await prisma.post.findMany({
  include: { author: true },
});
```

### Prompting Your AI Agent

```
I have a slow database query. Help me optimize it.

Query:
[paste SQL or Prisma findMany call]

Schema:
[paste relevant Prisma models]

EXPLAIN ANALYZE output:
[paste output]

Current indexes:
[paste indexes]

What's the bottleneck, and what index or query change would fix it?
```

---

## 16.4 NoSQL with MongoDB

Sometimes relational models don't fit. NoSQL document stores excel for certain use cases.

### When to Use MongoDB

| Good Fit | Poor Fit |
|----------|----------|
| Flexible/varying schemas | Highly relational data |
| Embedded, nested data | Complex joins and transactions |
| Rapid prototyping | Strict referential integrity |
| Document-oriented data | Many-to-many relationships |
| Read-heavy workloads | Write-heavy with frequent schema changes |

### Document Modeling

```
// Relational (SQL): users, orders, order_items, products

// Document (MongoDB): Embed related data
{
  "_id": "user_123",
  "name": "Alice",
  "orders": [
    {
      "order_id": "ord_456",
      "date": "2024-01-15",
      "items": [
        { "product": "Keyboard", "price": 99.99, "qty": 1 },
        { "product": "Mouse", "price": 49.99, "qty": 2 }
      ],
      "total": 199.97
    }
  ]
}
```

### Embedding vs Referencing

| Approach | When to Use | Example |
|----------|-------------|---------|
| Embed (subdocument) | Data is always accessed together | Order items within an order |
| Embed (array) | Small, bounded lists | Tags on a blog post |
| Reference (ID) | Data grows unbounded | User's comments across many posts |
| Reference (ID) | Data needs independent queries | Products referenced by many orders |

### Prisma + MongoDB

```prisma
datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id     String @id @default(auto()) @map("_id") @db.ObjectId
  email  String @unique
  name   String
  posts  Post[]
}

model Post {
  id       String @id @default(auto()) @map("_id") @db.ObjectId
  title    String
  content  String
  author   User   @relation(fields: [authorId], references: [id])
  authorId String @db.ObjectId
}
```

### Prompting Your AI Agent

```
I'm considering MongoDB for [feature description]. Generate:

1. A document schema (JSON structure) showing embedded vs referenced data
2. A Prisma schema if using MongoDB with Prisma
3. Example queries for the two most common access patterns
4. Explain why MongoDB is or isn't a good fit for this use case

The feature needs to:
- [access pattern 1]
- [access pattern 2]
- [access pattern 3]
```

---

## 16.5 Redis Data Structures

Redis is an in-memory data store with versatile data structures. It's not a primary database but a powerful complement.

### Data Structures and Use Cases

```typescript
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.REDIS_URL,
  token: process.env.REDIS_TOKEN,
});

// STRING: Cache, counters, sessions
await redis.set('user:42:session', 'token_abc', { ex: 3600 });
const session = await redis.get('user:42:session');
await redis.incr('page_views:homepage');

// LIST: Message queues, recent activity
await redis.lpush('notifications:user_42', 'New comment on your post');
const recent = await redis.lrange('notifications:user_42', 0, 9);

// SET: Unique items, tags, followers
await redis.sadd('post:99:likes', 'user_42');
await redis.sadd('post:99:likes', 'user_17');
const count = await redis.scard('post:99:likes');
const isLiked = await redis.sismember('post:99:likes', 'user_42');

// SORTED SET: Leaderboards, rate limiting, scheduling
await redis.zadd('leaderboard', { score: 2500, member: 'user_42' });
await redis.zadd('leaderboard', { score: 3100, member: 'user_17' });
const top10 = await redis.zrange('leaderboard', 0, 9, { rev: true });

// HASH: Objects, user profiles, product details
await redis.hset('user:42', { name: 'Alice', email: 'alice@x.com' });
const name = await redis.hget('user:42', 'name');
```

### Redis Caching Patterns: Read-Through vs. Write-Through

When designing production-grade backends, you must instruct your AI agent on the caching strategy to use.

#### 1. Read-Through Caching (Lazy Loading)
In this pattern, the application tries to fetch the data from the cache first. If it's a **cache miss**, it queries the database, writes the result to the cache with a Time-To-Live (TTL), and returns the data.

*Use case*: Heavy read workloads with less frequent updates (e.g., blog posts, product profiles).

```typescript
async function getPostReadThrough(postId: string) {
  const cacheKey = `post:${postId}`;

  // 1. Try cache
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached as string);

  // 2. Cache miss - query DB
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { author: true },
  });

  // 3. Populate cache
  if (post) {
    await redis.set(cacheKey, JSON.stringify(post), { ex: 300 }); // 5m TTL
  }
  return post;
}
```

#### 2. Write-Through Caching
In this pattern, when data is updated or created, it is written to **both the cache and the database** in the same transaction or execution block. This ensures that the cache is never stale, but introduces write latency.

*Use case*: Real-time systems where cache hit rate must remain high and stale data is unacceptable (e.g., active user sessions, shopping carts).

```typescript
async function updatePostWriteThrough(postId: string, data: any) {
  const cacheKey = `post:${postId}`;

  // 1. Write to database
  const updatedPost = await prisma.post.update({
    where: { id: postId },
    data,
  });

  // 2. Immediately update the cache
  await redis.set(cacheKey, JSON.stringify(updatedPost), { ex: 3600 }); // 1h TTL

  return updatedPost;
}
```

#### Cache Invalidation Strategy
To prevent stale read-through caches when a write occurs without a write-through pattern, enforce an **Invalidate-on-Write** strategy. During an update or delete, ensure the agent immediately removes the cached key:
```typescript
await redis.del(`post:${postId}`);
```

### Rate Limiting with Redis

```typescript
async function checkRateLimit(userId: string): Promise<boolean> {
  const key = `ratelimit:api:${userId}`;
  const limit = 100; // requests
  const window = 60; // seconds

  const current = await redis.incr(key);
  if (current === 1) {
    await redis.expire(key, window);
  }

  return current <= limit;
}
```

### Prompting Your AI Agent

```
I need to add Redis caching to my app. Generate:

1. A cache helper that wraps database queries with Redis
2. TTL strategy: which data types get which TTL
3. Cache invalidation on writes (update or delete cache keys)
4. Rate limiting middleware for API routes
5. A session store using Redis STRING with 24h expiry

My data: posts (frequent reads, occasional writes), user sessions, API rate limits
```

---

## 16.6 Database Migrations

Migrations let you evolve your database schema safely over time.

### Migration Best Practices

| Practice | Why |
|----------|-----|
| One change per migration | Easy to roll back individual changes |
| Reversible migrations | Always provide a `down` or `rollback` |
| Test migrations on staging | Never run untested migrations on production |
| Backfill data first | Add column as nullable, backfill, then add NOT NULL |
| Use transactions | Wrap schema changes in transaction when possible |
| Lock timeouts | Prevent migrations from blocking production traffic |

### Prisma Migration Workflow

```bash
# Create a migration from schema changes
npx prisma migrate dev --name add_profile_table

# Apply to production
npx prisma migrate deploy

# Roll back (Prisma doesn't support automatic rollback)
# You must create a new migration that reverses the changes
```

### Safe Migration Example

```prisma
// Step 1: Add column as optional
model User {
  id        String   @id @default(cuid())
  timezone  String?  // Nullable initially
}

// Step 2: Backfill existing rows
// Run SQL to populate timezone for existing users based on their region

// Step 3: Make column required
model User {
  id        String   @id @default(cuid())
  timezone  String   // Now required
}
```

### Handling Production Migrations

```sql
-- Safe: Add column without locking
ALTER TABLE users ADD COLUMN IF NOT EXISTS timezone text;

-- Dangerous: Adding a NOT NULL column without default
ALTER TABLE users ADD COLUMN timezone text NOT NULL;  -- LOCKS the table!

-- Safe approach:
ALTER TABLE users ADD COLUMN timezone text;                    -- Instant
UPDATE users SET timezone = 'UTC' WHERE timezone IS NULL;       -- Gradual
ALTER TABLE users ALTER COLUMN timezone SET NOT NULL;           -- Fast with check
```

### Prompting Your AI Agent

```
I need to add [describe new feature] to my database. Generate:

1. A migration plan with multiple steps (add column, backfill, make required)
2. The Prisma schema changes
3. Any SQL migration scripts for production safety
4. Rollback instructions

Current schema: [paste relevant Prisma models]
New requirements: [describe what needs to change]
```

---

## 16.7 Backup & Recovery

Data loss is not a matter of if, but when. Automate backups.

### PostgreSQL Backup Strategy

```bash
# Daily full backup
pg_dump -Fc myapp > /backups/myapp_$(date +%Y%m%d).dump

# Continuous archiving (WAL) for point-in-time recovery
# In postgresql.conf:
archive_mode = on
archive_command = 'cp %p /backups/wal/%f'

# Restore from backup
pg_restore -d myapp /backups/myapp_20240115.dump
```

### Backup Checklist

| Requirement | Implementation |
|-------------|---------------|
| Automated daily backups | Cron job or pg_cron |
| Off-site storage | Upload to S3 / GCS / Azure Blob |
| Point-in-time recovery | WAL archiving |
| Retention policy | 30 days daily, 12 months monthly |
| Restore testing | Automated restore to staging weekly |
| Encryption | Encrypt backups at rest and in transit |

### Prompting Your AI Agent

```
Set up a backup strategy for my PostgreSQL database. Generate:

1. A backup script (daily full + WAL archiving)
2. A Docker Compose or Kubernetes CronJob for automation
3. S3 upload with 30-day lifecycle policy
4. A restore procedure document
5. Monitoring alert for backup failures

Database: PostgreSQL 16 running in Docker
Provider: AWS (S3 for backups) or your preferred cloud
```

---

## 16.8 Chapter Verification

Run these checks to verify you've completed the chapter:

```bash
# Check 1: Indexes exist on foreign keys
# Look at your Prisma schema or run:
# \di in psql to list indexes

# Check 2: No N+1 queries in your code
grep -r "findUnique\|findFirst" src/ --include="*.ts" | grep -v "include\|select"

# Check 3: Cache layer exists
grep -r "redis\|cache" src/lib/ --include="*.ts"

# Check 4: Migrations folder exists
test -d prisma/migrations && echo "Migrations configured"

# Check 5: Backup plan documented
test -f docs/backup.md || echo "Consider writing a backup plan"
```

---

## Summary

You've moved beyond basic CRUD to advanced data management:

- **Normalization**: Eliminate redundancy with 1NF, 2NF, 3NF — but denormalize when performance demands it
- **Indexing**: B-tree, GiST, GIN, and partial indexes for targeted performance
- **Query optimization**: Use EXPLAIN ANALYZE to find slow spots; watch for N+1 queries
- **NoSQL**: MongoDB document stores for flexible, embedded data
- **Redis**: In-memory data structures for caching, rate limiting, and real-time features
- **Migrations**: Evolve your schema safely with reversible, tested migration plans
- **Backups**: Automated, encrypted, off-site — test your restores!
