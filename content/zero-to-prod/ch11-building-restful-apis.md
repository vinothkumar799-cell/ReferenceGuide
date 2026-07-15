---
title: Building RESTful APIs
subtitle: GET, POST, PUT, DELETE; Status Codes; Postman Testing
description: Design and build RESTful APIs following industry conventions. Master the four HTTP verbs, understand when to use each status code, and test your APIs like a professional with Postman.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 10 completed
  - Express.js basics
learningObjectives:
  - Design RESTful endpoints following resource conventions
  - Implement GET, POST, PUT, and DELETE handlers
  - Parse request body, query params, and URL params
  - Return appropriate HTTP status codes for each scenario
  - Test APIs thoroughly using Postman
keyConcepts:
  - RESTful Resource Design
  - HTTP Methods (GET, POST, PUT, DELETE)
  - Request Parsing (Body, Params, Query)
  - HTTP Status Codes
  - Postman API Testing
---

# Chapter 11: Building RESTful APIs

## 11.1 The Library Analogy

Think of a RESTful API as a library:

- **Resources** are the books — `books`, `authors`, `members`
- **Endpoints** are the sections in the library — `/books`, `/authors`, `/members`
- **HTTP methods** are the actions you can take:
  - `GET /books` = Browse the shelves (list all books)
  - `GET /books/42` = Pick up a specific book (get one)
  - `POST /books` = Donate a new book (create)
  - `PUT /books/42` = Replace a book entirely (update)
  - `PATCH /books/42` = Fix a torn page (partial update)
  - `DELETE /books/42` = Remove a book (delete)

REST (Representational State Transfer) is a set of conventions for designing APIs. It's not a strict standard — think of it as best practices that the industry has agreed on.

## 11.2 Resource Naming Conventions

| Good | Bad | Why |
|------|-----|-----|
| `GET /users` | `GET /getUsers` | Resources are nouns, not verbs |
| `GET /users/42` | `GET /user?id=42` | Use URL params, not query strings for IDs |
| `POST /orders` | `POST /createOrder` | The HTTP method already says "create" |
| `GET /users/42/orders` | `GET /getUserOrders` | Nest related resources |
| `GET /users/42/orders/7` | `GET /getOrderForUser` | Deep nesting shows hierarchy |

**Key rules:**

- Use plural nouns for resources: `/users`, not `/user`
- Use lowercase and hyphens: `/blog-posts`, not `/blogPosts`
- Nest resources to show relationships: `/users/42/orders/7`
- Version your API: `/api/v1/users`

## 11.3 HTTP Methods and Their Meanings

| Method | Action | Status Code | Idempotent? | Safe? |
|--------|--------|-------------|-------------|-------|
| `GET` | Retrieve data | 200 OK | Yes | Yes |
| `POST` | Create a new resource | 201 Created | No | No |
| `PUT` | Replace an entire resource | 200 OK | Yes | No |
| `PATCH` | Partially update a resource | 200 OK | No | No |
| `DELETE` | Remove a resource | 204 No Content | Yes | No |

**Idempotent** means doing it multiple times has the same effect as doing it once. `GET /users/42` ten times returns the same result. `POST /users` ten times creates ten users.

**Safe** means it doesn't change anything on the server. `GET` and `HEAD` are safe. `POST`, `PUT`, `DELETE` are not.

## 11.4 Status Codes in Detail

**2xx Success:**

| Code | Meaning | When to Use |
|------|---------|-------------|
| 200 | OK | GET, PUT, PATCH succeeded |
| 201 | Created | POST created a new resource |
| 204 | No Content | DELETE succeeded (no body needed) |

**3xx Redirection:**

| Code | Meaning | When to Use |
|------|---------|-------------|
| 301 | Moved Permanently | Resource has a new URL forever |
| 302 | Found (Temporary Redirect) | Resource temporarily at another URL |

**4xx Client Error:**

| Code | Meaning | When to Use |
|------|---------|-------------|
| 400 | Bad Request | Missing or invalid fields in request body |
| 401 | Unauthorized | No authentication token provided |
| 403 | Forbidden | Authenticated but doesn't have permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource (e.g., email already used) |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |

**5xx Server Error:**

| Code | Meaning | When to Use |
|------|---------|-------------|
| 500 | Internal Server Error | Unexpected server error (generic) |
| 503 | Service Unavailable | Server is down for maintenance |

## 11.5 Building a Full CRUD API

```javascript
const express = require('express');
const router = express.Router();

// In-memory store
let items = [];
let nextId = 1;

// CREATE — POST /items
router.post('/', (req, res) => {
  const { name, price } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: 'Name and price are required' });
  }
  const item = { id: nextId++, name, price, createdAt: new Date() };
  items.push(item);
  res.status(201).json(item);
});

// READ all — GET /items
router.get('/', (req, res) => {
  res.json(items);
});

// READ one — GET /items/:id
router.get('/:id', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

// UPDATE — PUT /items/:id
router.put('/:id', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const { name, price } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: 'Name and price are required' });
  }

  item.name = name;
  item.price = price;
  item.updatedAt = new Date();
  res.json(item);
});

// DELETE — DELETE /items/:id
router.delete('/:id', (req, res) => {
  const index = items.findIndex(i => i.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Item not found' });
  items.splice(index, 1);
  res.status(204).send();
});

module.exports = router;
```

## 11.6 Error Handling Pattern

A consistent error response format makes frontend development much easier:

```javascript
// Consistent error response helper
function createError(status, message) {
  return {
    error: true,
    status,
    message,
    timestamp: new Date().toISOString(),
  };
}

// In your routes
app.get('/users/:id', (req, res) => {
  const user = findUser(req.params.id);
  if (!user) {
    return res.status(404).json(
      createError(404, `User with id ${req.params.id} not found`)
    );
  }
  res.json({ data: user });
});
```

**Global error handler middleware:**

```javascript
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: true,
    message: err.message || 'Internal Server Error',
  });
});
```

## 11.7 Testing APIs with Postman

Postman is a GUI tool for testing APIs. It's the industry standard.

**Installation:** Download from `https://www.postman.com/downloads/`

**Basic workflow:**

1. Create a new **Collection** (e.g., "My API")
2. Add a new **Request**
3. Set the HTTP method (GET, POST, PUT, DELETE)
4. Enter the URL: `http://localhost:3001/api/items`
5. For POST/PUT:
   - Go to the **Body** tab
   - Select **raw** and **JSON**
   - Enter the JSON body
6. Click **Send**
7. View the response status, body, and headers

**Postman features worth using:**

- **Environment Variables** — Store `{{base_url}}` so you can switch between dev/staging/prod
- **Collections** — Group related requests (Users, Items, Orders)
- **Tests** — Write JavaScript assertions to automate testing
- **Pre-request Scripts** — Set up authentication tokens before each request

## 11.8 API Design Checklist

Before you finalize an endpoint, ask:

- [ ] Is the resource name a plural noun? (`/items`, not `/getItems`)
- [ ] Does the HTTP method match the action? (POST to create, not GET)
- [ ] Is the status code appropriate? (201 for create, 204 for delete)
- [ ] Is the error response consistent across all endpoints?
- [ ] Are related resources nested? (`/users/42/orders`)
- [ ] Is the API versioned? (`/api/v1/`)
- [ ] Does the response include a useful error message?

---

## Key Takeaways

- REST organizes APIs around resources (nouns) and HTTP methods (verbs).
- Use the right status code for every response — frontend code depends on it.
- `GET` reads, `POST` creates, `PUT` replaces, `PATCH` updates partially, `DELETE` removes.
- Always validate input and return clear error messages.
- Test every endpoint with Postman before connecting it to your frontend.

## Common Pitfalls

- ❌ Using GET to create resources — GET should never change data on the server.
- ❌ Returning 200 for everything — use 201 for creation, 204 for deletion.
- ❌ Not validating input — always check that required fields are present.
- ❌ Inconsistent error formats — every error should have the same structure.
- ❌ Not versioning your API — frontend code breaks when the API changes without warning.
