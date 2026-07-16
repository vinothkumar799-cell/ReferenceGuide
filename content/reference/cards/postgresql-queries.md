---
title: PostgreSQL Query Quick Reference
---

```sql
-- Create table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert
INSERT INTO users (name, email) VALUES ('Alice', 'alice@example.com');

-- Query
SELECT * FROM users WHERE email LIKE '%@example.com' ORDER BY created_at DESC;

-- Join
SELECT u.name, o.total
FROM users u
JOIN orders o ON u.id = o.user_id;

-- Index
CREATE INDEX idx_users_email ON users(email);

-- Explain
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'alice@example.com';
```
