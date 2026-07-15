---
title: MongoDB Deep Dive
subtitle: Flexible Schemas, Embedded Documents, and Referencing
description: Model data for MongoDB document stores. Learn when to embed vs. reference, design flexible schemas that evolve with your app, and use the aggregation pipeline for complex queries.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 15 completed
  - General database concepts
learningObjectives:
  - Design document schemas for MongoDB collections
  - Decide between embedded documents and references
  - Build aggregation pipelines for data analysis
  - Understand when MongoDB outperforms relational databases
keyConcepts:
  - Documents & Collections
  - Embedded Documents vs. Referencing
  - Schema Design Patterns
  - MongoDB Aggregation Pipeline
  - Indexing in MongoDB
---

# Chapter 17: MongoDB Deep Dive

## 17.1 The JSON Filing Cabinet Analogy

If PostgreSQL is a filing cabinet with identical folders (same fields, same structure), MongoDB is a **cabinet where every folder can be different**.

User document 1:
```json
{ "name": "Alice", "email": "alice@aol.com", "phone": "555-0100" }
```

User document 2:
```json
{ "name": "Bob", "email": "bob@gmail.com", "address": { "city": "NYC", "zip": "10001" } }
```

Alice has a phone but no address. Bob has an address but no phone. In MongoDB, this is perfectly fine. In PostgreSQL, you'd need nullable columns for every optional field.

## 17.2 Documents and Collections

In MongoDB:

- A **document** is a single JSON-like object (similar to a row in PostgreSQL)
- A **collection** is a group of documents (similar to a table)
- Documents in the same collection can have different fields (no schema enforcement)

**Starting MongoDB with Docker:**

```bash
docker run --name my-mongo -p 27017:27017 -d mongo:7
```

## 17.3 Embedded Documents vs. Referencing

This is the most important design decision in MongoDB.

**Embedding** — Put related data inside the parent document:

```json
{
  "_id": "user_001",
  "name": "Alice",
  "orders": [
    { "id": "ord_001", "total": 29.99, "items": 3 },
    { "id": "ord_002", "total": 49.99, "items": 1 }
  ]
}
```

**Referencing** — Keep related data in separate collections with IDs:

```json
// users collection
{ "_id": "user_001", "name": "Alice" }

// orders collection
{ "_id": "ord_001", "user_id": "user_001", "total": 29.99 }
```

**When to embed:**

- The child data is always accessed with the parent (displaying a blog post with comments)
- The child data is small (less than a few dozen items)
- The child data doesn't need to be accessed independently
- Example: Comments on a blog post, items in a shopping cart

**When to reference:**

- The child data is large and would exceed the 16MB document limit
- The child data needs to be accessed independently
- The child data is shared across multiple parents
- Example: Users (shared by orders, comments, posts), Products (appear in many orders)

**Rule of thumb:** Embed until the pain of referencing outweighs the pain of embedding. Start with embedding, split into references when you need to.

## 17.4 Schema Design Patterns

**One-to-One:** Embed the related data directly:

```json
{
  "_id": "user_001",
  "name": "Alice",
  "profile": { "bio": "JavaScript developer", "avatar": "alice.jpg" }
}
```

**One-to-Few:** Embed an array of items:

```json
{
  "_id": "user_001",
  "name": "Alice",
  "addresses": [
    { "type": "home", "city": "NYC" },
    { "type": "work", "city": "SF" }
  ]
}
```

**One-to-Many:** Reference by ID:

```json
// users
{ "_id": "user_001", "name": "Alice" }

// orders
{ "_id": "ord_001", "user_id": "user_001", "total": 29.99 }
```

**Many-to-Many:** Reference with an array of IDs:

```json
// students
{ "_id": "student_001", "name": "Alice", "courses": ["course_001", "course_003"] }

// courses
{ "_id": "course_001", "name": "Math 101", "students": ["student_001", "student_002"] }
```

## 17.5 Basic CRUD Operations

```javascript
// Using the MongoDB shell or Compass

// CREATE
db.users.insertOne({
  name: "Alice",
  email: "alice@example.com",
  role: "user"
});

db.products.insertMany([
  { name: "Laptop", price: 999, inStock: true },
  { name: "Mouse", price: 29, inStock: true },
]);

// READ
db.users.findOne({ email: "alice@example.com" });
db.products.find({ price: { $lt: 50 } });
db.users.find({ role: "user" }).sort({ name: 1 }).limit(10);

// UPDATE
db.users.updateOne(
  { email: "alice@example.com" },
  { $set: { role: "admin" } }
);

// DELETE
db.users.deleteOne({ email: "bob@example.com" });
```

## 17.6 The Aggregation Pipeline

Aggregations in MongoDB are like JOINs and GROUP BY in SQL. They process documents through a pipeline of stages:

```javascript
db.orders.aggregate([
  // Stage 1: Filter
  { $match: { status: "delivered" } },

  // Stage 2: Group by user_id, calculate totals
  { $group: {
    _id: "$user_id",
    totalSpent: { $sum: "$total" },
    orderCount: { $count: {} }
  }},

  // Stage 3: Sort by total spent (descending)
  { $sort: { totalSpent: -1 } },

  // Stage 4: Limit to top 10
  { $limit: 10 },

  // Stage 5: Look up user details (like a JOIN)
  { $lookup: {
    from: "users",
    localField: "_id",
    foreignField: "_id",
    as: "user"
  }},
]);
```

This is equivalent to:

```sql
SELECT u.name, SUM(o.total) as total_spent, COUNT(*) as order_count
FROM orders o
JOIN users u ON o.user_id = u.id
WHERE o.status = 'delivered'
GROUP BY u.id, u.name
ORDER BY total_spent DESC
LIMIT 10;
```

## 17.7 Indexing in MongoDB

Indexes work the same way as PostgreSQL — they speed up queries:

```javascript
// Create a single-field index
db.users.createIndex({ email: 1 });

// Create a compound index
db.orders.createIndex({ user_id: 1, created_at: -1 });

// Create a text index for full-text search
db.articles.createIndex({ title: "text", body: "text" });
// Then search:
db.articles.find({ $text: { $search: "mongodb indexing" } });

// List all indexes
db.users.getIndexes();
```

**Without an index**, MongoDB performs a **collection scan** — it reads every single document. On a collection with 1 million documents, this takes seconds. With an index, the same query takes milliseconds.

---

## Key Takeaways

- MongoDB stores data as JSON-like documents. Documents in the same collection can have different fields.
- Embed related data when it's small and always accessed together. Reference when data is large or shared.
- Use the aggregation pipeline for complex queries that span collections.
- Always create indexes for fields used in `find`, `sort`, and `group` operations.
- The 16MB document size limit prevents unlimited embedding.

## Common Pitfalls

- ❌ Embedding everything without considering the 16MB document size limit.
- ❌ Not creating indexes — collection scans become catastrophically slow as data grows.
- ❌ Using MongoDB like a relational database (normalizing everything, joining in application code).
- ❌ Not using `$lookup` efficiently — multiple lookups in a pipeline slow down dramatically.
- ❌ Assuming no-schema means "no structure" — your application code still expects certain fields.
