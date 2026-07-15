---
title: Introduction to Server-Side JavaScript
subtitle: Node.js, Express.js, and Your First API Endpoint
description: Move from the browser to the server. Learn what Node.js is, how the event loop handles thousands of concurrent requests, and build your first API endpoint with Express.js.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 5-6 completed
  - JavaScript fundamentals
learningObjectives:
  - Understand what Node.js is and why it runs JavaScript on servers
  - Explain the event loop and non-blocking I/O
  - Create a web server with Express.js
  - Build your first REST API endpoint
  - Test APIs with browser and curl
keyConcepts:
  - Node.js Runtime
  - Event Loop & Non-Blocking I/O
  - Express.js Framework
  - Routing & Middleware
  - Request & Response Objects
---

# Chapter 10: Introduction to Server-Side JavaScript

## 10.1 The Restaurant Kitchen Analogy

Up until now, you've been working in the dining room (the frontend). Your JavaScript ran in the browser, creating the UI that users see and interact with.

Now you're moving into the **kitchen** (the backend). This is where the real work happens:

- **The stove** is the **server** — it's always on, always running.
- **The chef** is **Node.js** — it processes incoming orders (requests).
- **The recipes** are your **route handlers** — they define what to do for each type of order.
- **The order slip system** is **Express.js** — it organizes how orders arrive and are dispatched.

## 10.2 What is Node.js?

Node.js is a **runtime** that lets you run JavaScript on a server, outside of a browser. Created by Ryan Dahl in 2009, it took the JavaScript engine from Chrome (V8) and made it work on any computer.

**Before Node.js:** JavaScript could only run in browsers. To build a server, you needed a different language like PHP, Python, or Ruby.

**After Node.js:** JavaScript runs everywhere — browser, server, desktop, even robots.

**Key characteristics:**

- **Single-threaded** — One main thread handles everything
- **Non-blocking I/O** — It doesn't wait for file reads or database queries; it starts them and moves on
- **Event-driven** — It reacts to events (a request arrives, a file finishes reading) instead of polling

## 10.3 The Event Loop

Node.js's event loop is like a very efficient restaurant waiter:

```
1. A new customer arrives (request)
2. Waiter takes the order (starts processing)
3. Waiter gives the order to the chef (starts database query)
4. Instead of standing there waiting, the waiter serves other customers
5. Chef finishes cooking (database responds)
6. Waiter picks up the finished dish and delivers it (sends response)
```

This is **non-blocking I/O**. Node.js can handle thousands of simultaneous connections because it never stops to wait for slow operations.

**Analogy:** Compare a single-threaded coffee shop (one barista who waits for each drink) with a multi-threaded one (multiple baristas). Now imagine a coffee shop where the barista starts making a drink, then the espresso machine beeps when it's done, so the barista finishes it while also taking the next order. That's Node.js's event loop.

## 10.4 Setting Up a Node.js Project

```bash
mkdir my-api
cd my-api
npm init -y
```

This creates a `package.json` file — your project's manifest.

## 10.5 Express.js — The Web Framework

Express.js is the most popular Node.js web framework. It provides:
- **Routing** — Match URLs to handler functions
- **Middleware** — Process requests before they reach handlers
- **Request/Response** — Easy access to request data and response methods

```bash
npm install express
```

**Your first Express server:**

```javascript
// index.js
const express = require('express');
const app = express();
const PORT = 3001;

// A route handler
app.get('/', (req, res) => {
  res.send('Hello, World!');
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

Run it:

```bash
node index.js
```

Open `http://localhost:3001` in your browser. You should see "Hello, World!"

## 10.6 Route Parameters and Query Strings

```javascript
// URL parameter: /users/42
app.get('/users/:id', (req, res) => {
  const userId = req.params.id;
  res.json({ id: userId, name: 'Alice' });
});

// Query string: /search?q=javascript&page=1
app.get('/search', (req, res) => {
  const { q, page } = req.query;
  res.json({ query: q, page: page || 1 });
});
```

## 10.7 Request Body (for POST requests)

To read JSON bodies, you need a middleware called `express.json()`:

```javascript
app.use(express.json());

app.post('/users', (req, res) => {
  const { name, email } = req.body;
  // Save to database...
  res.status(201).json({ message: 'User created', name, email });
});
```

## 10.8 Response Methods

| Method | What It Does |
|--------|-------------|
| `res.send(data)` | Sends a string or buffer |
| `res.json(obj)` | Sends JSON (most common for APIs) |
| `res.status(code)` | Sets the HTTP status code (chain with others) |
| `res.redirect(url)` | Redirects to another URL |
| `res.sendFile(path)` | Sends a file |

**Chaining:**

```javascript
res.status(201).json({ id: 1, name: 'Alice' });
```

## 10.9 Middleware

Middleware functions run between receiving a request and sending a response. They can:
- Modify the request (`req`)
- Modify the response (`res`)
- End the request-response cycle
- Call the next middleware

```javascript
// Logger middleware — runs on every request
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
  next(); // Pass to the next handler
});

// Auth middleware (simple version)
app.use('/api', (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  next();
});
```

**Middleware order matters.** Express runs them in the order they're defined.

## 10.10 Your First Complete API

```javascript
const express = require('express');
const app = express();
const PORT = 3001;

// Middleware
app.use(express.json());

// In-memory data store
let users = [];
let nextId = 1;

// GET /users — list all users
app.get('/users', (req, res) => {
  res.json(users);
});

// GET /users/:id — get one user
app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// POST /users — create a user
app.post('/users', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }
  const user = { id: nextId++, name, email };
  users.push(user);
  res.status(201).json(user);
});

// DELETE /users/:id — delete a user
app.delete('/users/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'User not found' });
  users.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

## 10.11 Testing Your API

**Using a browser:** Visit `http://localhost:3001/users` — you'll see `[]`.

**Using curl (terminal):**

```bash
# Create a user
curl -X POST http://localhost:3001/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'

# Get all users
curl http://localhost:3001/users

# Get a specific user
curl http://localhost:3001/users/1
```

**Using Postman:** Create a new request, set the method (GET/POST), enter the URL, set headers, and for POST add a JSON body.

---

## Key Takeaways

- Node.js runs JavaScript on servers using the same V8 engine as Chrome.
- The event loop allows Node.js to handle thousands of concurrent requests without creating a new thread for each.
- Express.js is a minimal web framework that provides routing, middleware, and request/response handling.
- `req.params`, `req.query`, and `req.body` give you access to different parts of the request.
- Middleware functions process requests before they reach route handlers.

## Common Pitfalls

- ❌ Forgetting `express.json()` — `req.body` will be `undefined` for POST requests.
- ❌ Not calling `next()` in middleware — the request hangs forever.
- ❌ Starting with too many dependencies — Express + a few packages is enough.
- ❌ Hardcoding the port — use an environment variable: `process.env.PORT || 3001`.
- ❌ Putting sensitive logic in route handlers — extract into separate files/modules.
