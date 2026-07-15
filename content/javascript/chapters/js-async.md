---
description: "JavaScript runs in a single thread — yet handles thousands of operations concurrently. Understand the event loop, write clean asynchronous code with promises and async/await, and avoid callback hell."
estimatedTime: "2 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 5-6 completed"
  - "Comfortable with functions and callbacks"
learningObjectives:
  - "Explain how the event loop enables non-blocking I/O"
  - "Create and chain promises for async operations"
  - "Write async functions with await for readable async code"
  - "Handle errors in async code with try/catch"
  - "Run tasks in parallel with Promise.all"
keyConcepts:
  - "Event Loop & Call Stack"
  - "Callbacks & Callback Hell"
  - "Promises (resolve, reject, chaining)"
  - "Async / Await Syntax"
  - "Promise.all, Promise.race"
  - "Microtasks vs. Macrotasks"
---

## The Problem: Blocking

JavaScript is single-threaded. If one operation takes too long, everything stops:

```javascript
console.log("Start");

// This blocks for 3 seconds
const start = Date.now();
while (Date.now() - start < 3000) {}

console.log("End");  // Runs 3 seconds later
```

## The Solution: Asynchronous Code

Non-blocking operations let other code run while waiting:

```javascript
console.log("Start");

setTimeout(() => {
  console.log("2 seconds later");
}, 2000);

console.log("End");  // Runs immediately
```

## The Event Loop

The event loop constantly checks:
1. Is the call stack empty?
2. If yes, move tasks from the callback queue to the stack

This is how JavaScript handles concurrency with a single thread.

## Callbacks

The original async pattern:

```javascript
function fetchData(callback) {
  setTimeout(() => {
    callback("Data received");
  }, 1000);
}

fetchData((data) => {
  console.log(data);
});
```

## Promises

Promises represent a value that may be available now, later, or never:

```javascript
const promise = new Promise((resolve, reject) => {
  const success = true;

  if (success) {
    resolve("Operation succeeded!");
  } else {
    reject("Operation failed!");
  }
});
```

### Using Promises

```javascript
fetch("/api/users")
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error(error))
  .finally(() => console.log("Done"));
```

## Async / Await

Syntactic sugar over promises — makes async code read like synchronous code:

```javascript
async function getUsers() {
  try {
    const response = await fetch("/api/users");
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error("Failed to fetch users:", error);
  }
}
```

## Running Tasks in Parallel

```javascript
const [users, posts, comments] = await Promise.all([
  fetch("/api/users").then(r => r.json()),
  fetch("/api/posts").then(r => r.json()),
  fetch("/api/comments").then(r => r.json()),
]);
```

## Key Takeaways

- The event loop enables non-blocking I/O in a single thread
- Promises chain async operations and handle errors
- Async/await makes promises easier to read and write
- Always handle errors with try/catch in async functions
- Use Promise.all for parallel operations
- Avoid the "callback hell" of nested callbacks
