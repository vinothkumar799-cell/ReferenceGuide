---
number: D
title: SQL Cheat Sheet
---

## Basic Queries

```sql
-- Select all columns
SELECT * FROM users;

-- Select specific columns
SELECT id, name, email FROM users;

-- Filter with WHERE
SELECT * FROM users WHERE status = 'active';

-- Pattern matching
SELECT * FROM users WHERE name LIKE 'John%';
```

## Filtering & Ordering

```sql
-- AND / OR / NOT
SELECT * FROM orders WHERE status = 'pending' AND amount > 100;

-- IN clause
SELECT * FROM users WHERE country IN ('US', 'UK', 'CA');

-- BETWEEN
SELECT * FROM orders WHERE created_at BETWEEN '2024-01-01' AND '2024-12-31';

-- ORDER BY
SELECT * FROM products ORDER BY price DESC;

-- LIMIT / OFFSET
SELECT * FROM reviews ORDER BY created_at DESC LIMIT 10 OFFSET 20;
```

## Joins

```sql
-- INNER JOIN (only matching rows)
SELECT u.name, o.total
FROM users u
INNER JOIN orders o ON u.id = o.user_id;

-- LEFT JOIN (all users, even without orders)
SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON u.id = o.user_id;

-- RIGHT JOIN (all orders, even without users)
SELECT u.name, o.total
FROM users u
RIGHT JOIN orders o ON u.id = o.user_id;
```

## Aggregation

```sql
-- COUNT, SUM, AVG, MIN, MAX
SELECT COUNT(*), AVG(price), MIN(price), MAX(price)
FROM products;

-- GROUP BY
SELECT category, COUNT(*), AVG(price)
FROM products
GROUP BY category;

-- HAVING (filter after GROUP BY)
SELECT category, COUNT(*) as cnt
FROM products
GROUP BY category
HAVING cnt > 5;
```

## Window Functions

```sql
-- ROW_NUMBER
SELECT name, salary,
  ROW_NUMBER() OVER (ORDER BY salary DESC) as rank
FROM employees;

-- RANK with partition
SELECT department, name, salary,
  RANK() OVER (PARTITION BY department ORDER BY salary DESC) as dept_rank
FROM employees;

-- Running total
SELECT date, amount,
  SUM(amount) OVER (ORDER BY date) as running_total
FROM sales;
```

## Indexes

```sql
-- Create index
CREATE INDEX idx_users_email ON users(email);

-- Composite index
CREATE INDEX idx_orders_user_status ON orders(user_id, status);

-- Unique index
CREATE UNIQUE INDEX idx_users_email_unique ON users(email);

-- Drop index
DROP INDEX idx_users_email;
```

## Transactions

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
-- or ROLLBACK on error
```
