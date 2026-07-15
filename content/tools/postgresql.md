---
title: PostgreSQL
category: Infrastructure
difficulty: Intermediate
---

## What it is

PostgreSQL (often shortened to Postgres) is a powerful, open-source **relational database management system** (RDBMS) known for its standards compliance, extensibility, and reliability. It supports ACID transactions, advanced indexing, full-text search, JSON/JSONB columns, and custom data types. Postgres is the most widely deployed production database in the modern web ecosystem and is the database of choice throughout this textbook.

Unlike NoSQL stores, Postgres enforces a fixed schema per table with strong typing for every column. Rows are linked across tables via foreign keys, and queries use Structured Query Language (SQL) to join, filter, aggregate, and transform data.

## Why it's used in the textbook

PostgreSQL is the primary database in **Chapter 5** (Backend Patterns). The textbook uses it to teach:

- **Schema design** — modeling entities (users, posts, comments) with normalized tables and foreign key constraints.
- **Migrations** — evolving the schema over time without data loss.
- **Indexing strategy** — speeding up the queries that matter most.
- **Joins and transactions** — querying related data and ensuring atomicity.
- **Connection pooling** — handling many concurrent clients efficiently.

Virtually every backend example in the textbook assumes a Postgres database, and the Prisma ORM examples in Chapter 5 generate their migrations against Postgres.

## Key concepts explained simply

### Tables & Relations

Postgres stores data in **tables**, which are analogous to collections in NoSQL or sheets in a spreadsheet. Columns have fixed types (`INTEGER`, `TEXT`, `TIMESTAMP`, `BOOLEAN`, etc.). A **primary key** uniquely identifies each row; a **foreign key** references a primary key in another table, creating a relation.

```sql
CREATE TABLE users (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL
);

CREATE TABLE posts (
  id       SERIAL PRIMARY KEY,
  title    TEXT NOT NULL,
  body     TEXT,
  author_id INTEGER REFERENCES users(id)
);
```

Here every `post` belongs to exactly one `user` via `author_id`. The constraint `REFERENCES users(id)` ensures you cannot create a post with a non-existent user.

### Migrations

A **migration** is a versioned, reversible script that changes the database schema. Instead of running raw SQL directly on production, you write migration files (e.g., `20260714_create_users.sql`, `20260714_create_posts.sql`) and apply them sequentially. This ensures every environment — local, staging, production — has the exact same schema.

```sql
-- 001_create_users.sql
CREATE TABLE users (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL
);

-- 002_add_email_to_users.sql
ALTER TABLE users ADD COLUMN email TEXT UNIQUE;
```

In the textbook, Prisma handles migrations automatically by diffing your schema file against the database and generating the SQL for you.

### Indexing Strategy

An **index** is a data structure (usually a B-tree) that speeds up lookup queries at the cost of slower writes and extra disk space. Without an index, Postgres performs a sequential scan — reading every row. With an index, it can jump directly to the matching rows.

```sql
CREATE INDEX idx_users_email ON users (email);
```

This makes `SELECT * FROM users WHERE email = 'alice@example.com'` instantaneous even with millions of rows. The textbook emphasizes:

- Index columns used in `WHERE`, `JOIN`, and `ORDER BY` clauses.
- Avoid over-indexing — each index slows down `INSERT`/`UPDATE`/`DELETE`.
- Use **composite indexes** for queries that filter on multiple columns (e.g., `(status, created_at)`).
- Use **partial indexes** for high-frequency queries on a subset of rows (e.g., `WHERE status = 'active'`).

### Joins

A **JOIN** combines rows from two or more tables based on a related column. The most common type is `INNER JOIN`, which returns only rows that have a match in both tables.

```sql
SELECT users.name, posts.title
FROM users
INNER JOIN posts ON posts.author_id = users.id;
```

Other join types:
- `LEFT JOIN` — all rows from the left table, plus matches from the right (NULL where no match).
- `RIGHT JOIN` — the reverse of `LEFT JOIN`.
- `FULL OUTER JOIN` — all rows from both sides, with NULLs in non-matching columns.

### Transactions

A **transaction** groups multiple SQL statements into a single atomic unit: either all succeed and are committed, or any failure rolls back all changes. This is critical for financial operations, inventory management, or any multi-step write.

```sql
BEGIN;
  UPDATE accounts SET balance = balance - 100 WHERE id = 1;
  UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

If the second `UPDATE` fails (e.g., the target account doesn't exist), the `ROLLBACK` restores the first account's balance. Postgres guarantees **ACID** compliance (Atomicity, Consistency, Isolation, Durability).

### Connection Pooling

Every HTTP request that touches the database typically opens a new database connection. Creating and tearing down connections is expensive. A **connection pool** (managed by tools like `pgbouncer` or built into ORMs like Prisma) maintains a persistent set of open connections that are shared among requests.

```typescript
// Conceptual — Prisma handles this internally
const pool = new Pool({ max: 20, idleTimeoutMillis: 30000 });
const result = await pool.query('SELECT * FROM users');
```

The pool reuses connections, dramatically reducing latency under load.

## Basic usage example with code

### 1. Install Postgres (local dev)

```bash
# Windows (download from postgresql.org or use Docker)
docker run --name pg -e POSTGRES_PASSWORD=secret -p 5432:5432 -d postgres:16
```

### 2. Connect with psql and create a database

```bash
docker exec -it pg psql -U postgres
```

```sql
CREATE DATABASE textbook;
\c textbook;
```

### 3. Create tables with relations

```sql
CREATE TABLE users (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  email     TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE posts (
  id        SERIAL PRIMARY KEY,
  title     TEXT NOT NULL,
  body      TEXT,
  author_id INTEGER NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_posts_author ON posts (author_id);
```

### 4. Insert data

```sql
INSERT INTO users (name, email) VALUES ('Alice', 'alice@example.com');
INSERT INTO users (name, email) VALUES ('Bob', 'bob@example.com');

INSERT INTO posts (title, body, author_id) VALUES
  ('Hello World', 'First post!', 1),
  ('Postgres Tips', 'Some tips on indexing...', 1),
  ('My Journey', 'Learning to code...', 2);
```

### 5. Query with a join

```sql
SELECT u.name, p.title, p.created_at
FROM users u
INNER JOIN posts p ON p.author_id = u.id
ORDER BY p.created_at DESC;
```

```
  name  |     title      |         created_at
--------+----------------+----------------------------
 Alice  | Postgres Tips  | 2026-07-14 12:00:00+00
 Alice  | Hello World    | 2026-07-14 11:00:00+00
 Bob    | My Journey     | 2026-07-14 10:00:00+00
```

### 6. Use an indexed lookup

```sql
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'alice@example.com';
```

With the `UNIQUE` constraint on `email`, Postgres creates an index automatically. The `EXPLAIN ANALYZE` output will show an **Index Scan** instead of a **Sequential Scan**.

### 7. Transaction example

```sql
BEGIN;

UPDATE users SET name = 'Alice Johnson' WHERE id = 1;

INSERT INTO posts (title, body, author_id)
VALUES ('Updated Name', 'Explaining the rename', 1);

COMMIT;
```

If any statement in the block fails, run `ROLLBACK;` to undo everything.

## Related tools mentioned in the textbook

- **Prisma** — The ORM used throughout Chapter 5 to interact with Postgres. Prisma generates a type-safe client from a schema file and handles migrations. Postgres is the default database adapter for Prisma.
- **pgAdmin / psql** — Administration tools for querying and managing Postgres. Used in Chapter 5 for debugging and running raw SQL.
- **pgbouncer** — A lightweight connection pooler for Postgres, mentioned in Chapter 5 when discussing production deployment.
- **Docker** — Used in Chapter 2 (Dev Environment) and Chapter 8 (Deployment) to run Postgres locally in a container. The textbook's example `docker-compose.yml` includes a `postgres` service.
- **Redis** — Covered alongside Postgres in Chapter 5 and Chapter 10 as a complementary data store. Postgres is the source of truth; Redis is the caching/session layer.
