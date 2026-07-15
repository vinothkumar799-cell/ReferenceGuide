---
title: PostgreSQL Deep Dive
subtitle: Tables, Keys, Migrations, and JOIN Queries
description: Design robust database schemas with PostgreSQL. Master primary/foreign keys, write schema migrations safely, and compose complex JOIN queries to answer business questions.
estimatedTime: "3-4 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 15 completed
  - SQL basics
learningObjectives:
  - Design normalized database tables with appropriate data types
  - Define primary keys, foreign keys, and relationships
  - Write and run database migrations safely
  - Compose INNER, LEFT, RIGHT, and FULL JOIN queries
  - Use aggregate functions with GROUP BY
keyConcepts:
  - Table Design & Data Types
  - Primary Keys & Foreign Keys
  - One-to-Many & Many-to-Many Relationships
  - Database Migrations
  - JOIN Types (INNER, LEFT, RIGHT, FULL)
  - Aggregate Functions (COUNT, SUM, AVG)
---

# Chapter 16: PostgreSQL Deep Dive

## 16.1 The Spreadsheet Analogy

Think of a PostgreSQL table as a **highly organized spreadsheet**:

- Each **table** is a sheet (Users, Orders, Products)
- Each **row** is a record (one user, one order)
- Each **column** is a field (email, price, status)
- The **primary key** is the row number (unique identifier)
- A **foreign key** is a cell that says "see row 42 in the Users sheet"

PostgreSQL enforces the rules you set. If you say "every order must reference a real user," PostgreSQL will reject orders that don't.

## 16.2 Installing PostgreSQL

**Option 1: Local install**
Download from `https://www.postgresql.org/download/`

**Option 2: Docker (recommended)**
```bash
docker run --name my-postgres -e POSTGRES_PASSWORD=mysecretpassword -p 5432:5432 -d postgres:16
```

**Option 3: psql command-line client**
```bash
# Connect to the database
psql -h localhost -U postgres -d myapp

# List databases
\l

# Connect to a database
\c myapp

# List tables
\dt

# Describe a table
\d users
```

## 16.3 Data Types

| Type | Example | When to Use |
|------|---------|-------------|
| `SERIAL` | Auto-incrementing integer | Primary keys |
| `INTEGER` | 42 | Counts, small numbers |
| `DECIMAL(10,2)` | 29.99 | Prices, precise decimals |
| `VARCHAR(255)` | 'alice@example.com' | Short text (names, emails) |
| `TEXT` | Long paragraphs | Unlimited text |
| `BOOLEAN` | true / false | Flags, toggles |
| `TIMESTAMP` | 2024-01-15 14:30:00 | Dates with times |
| `DATE` | 2024-01-15 | Dates only |
| `UUID` | 'abc-123-def-456' | Universally unique IDs |
| `JSONB` | `{"key": "value"}` | JSON data (indexable) |
| `ARRAY` | `{1, 2, 3}` | Lists of same type |

## 16.4 Creating Tables with Relationships

**One-to-Many (User → Orders):**

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  total DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);
```

The `REFERENCES users(id)` creates a **foreign key** — every `user_id` in orders must exist in the `users` table. PostgreSQL won't let you create an order for a non-existent user.

**Many-to-Many (Products ↔ Orders):**

```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  price DECIMAL(10, 2) NOT NULL
);

-- Junction table for many-to-many
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  UNIQUE(order_id, product_id)
);
```

## 16.5 Database Migrations

A migration is a controlled change to your database schema. Instead of running raw SQL directly, you write migration files that can be version-controlled and replayed.

**Using Prisma (the ORM we'll cover in Chapter 19):**

```bash
npx prisma migrate dev --name add-email-to-users
```

This generates a SQL file like:

```sql
-- migrations/20240115_add_email_to_users/migration.sql
ALTER TABLE users ADD COLUMN email VARCHAR(255) UNIQUE;
```

**Why migrations instead of just altering the table?**

- **Reproducible** — every developer on the team gets the same schema
- **Versioned** — you can see exactly when each change was made
- **Rollback** — you can undo a migration if something goes wrong
- **Deployable** — CI/CD runs migrations before deploying the new code

**Migration best practices:**

- Never edit a migration that's already been merged
- Always write a down migration (how to undo it)
- Test migrations on a staging database first
- Back up the database before running migrations in production

## 16.6 JOIN Queries

JOINs combine data from multiple tables in a single query. They answer questions that span related data.

**Sample data:**

```
users:                    orders:
┌────┬───────┐           ┌────┬─────────┬────────┐
│ id │ name  │           │ id │ user_id │ total  │
├────┼───────┤           ├────┼─────────┼────────┤
│ 1  │ Alice │           │ 1  │ 1       │ 29.99  │
│ 2  │ Bob   │           │ 2  │ 1       │ 49.99  │
│ 3  │ Carol │           │ 3  │ 2       │ 19.99  │
└────┴───────┘           └────┴─────────┴────────┘
```

**INNER JOIN** — Returns only matching rows from both tables:

```sql
SELECT users.name, orders.total, orders.status
FROM users
INNER JOIN orders ON users.id = orders.user_id;
```

Result: Alice (2 orders), Bob (1 order). Carol has no orders, so she's excluded.

**LEFT JOIN** — Returns all rows from the left table, even without matches:

```sql
SELECT users.name, COALESCE(SUM(orders.total), 0) as total_spent
FROM users
LEFT JOIN orders ON users.id = orders.user_id
GROUP BY users.id, users.name;
```

Result: Alice ($79.98), Bob ($19.99), Carol ($0.00). Carol appears with 0.

**RIGHT JOIN** — All rows from the right table (opposite of LEFT JOIN, rarely used).

**FULL OUTER JOIN** — All rows from both tables, whether they match or not.

**JOIN with multiple tables:**

```sql
SELECT u.name, p.name as product, oi.quantity
FROM users u
JOIN orders o ON u.id = o.user_id
JOIN order_items oi ON o.id = oi.order_id
JOIN products p ON oi.product_id = p.id
WHERE u.id = 1;
```

This answers: "What products did Alice order, and how many of each?"

## 16.7 Aggregate Functions

Aggregates combine multiple rows into a single result:

```sql
-- Total orders per user
SELECT user_id, COUNT(*) as order_count, SUM(total) as total_spent
FROM orders
GROUP BY user_id;

-- Average order value (all users)
SELECT AVG(total) as avg_order_value FROM orders;

-- Most recent order per user
SELECT user_id, MAX(created_at) as last_order
FROM orders
GROUP BY user_id;

-- Users with orders over $50
SELECT user_id, COUNT(*) as big_orders
FROM orders
WHERE total > 50
GROUP BY user_id
HAVING COUNT(*) >= 1;
```

**WHERE vs. HAVING:** `WHERE` filters rows before grouping. `HAVING` filters groups after grouping.

## 16.8 Indexes

Indexes speed up lookups at the cost of slower writes:

```sql
-- Create an index on email (used for login lookups)
CREATE INDEX idx_users_email ON users(email);

-- Composite index for a common query pattern
CREATE INDEX idx_orders_user_status ON orders(user_id, status);

-- Remove an index
DROP INDEX idx_users_email;
```

Without an index on `email`, PostgreSQL scans every row to find a user by email. With an index, it jumps directly to the right row — like using the index at the back of a book instead of reading every page.

---

## Key Takeaways

- Primary keys uniquely identify rows. Foreign keys link related tables and enforce referential integrity.
- Migrations are version-controlled schema changes that can be rolled back.
- JOINs combine data from multiple tables based on foreign key relationships.
- `INNER JOIN` returns only matches; `LEFT JOIN` returns all from the left table.
- Aggregate functions (`COUNT`, `SUM`, `AVG`) summarize data with `GROUP BY`.
- Indexes speed up queries at the cost of slower inserts/updates.

## Common Pitfalls

- ❌ Not indexing columns used in `WHERE` clauses — queries get slower as data grows.
- ❌ Using `SELECT *` in production — always specify the columns you need.
- ❌ Forgetting foreign keys — orphaned data accumulates silently.
- ❌ Running migrations directly in production without testing — always test on staging first.
- ❌ Using `VARCHAR` for everything — choose the right data type for each column.
