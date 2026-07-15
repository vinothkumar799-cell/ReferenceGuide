---
description: "Ship code with confidence. Learn to write automated tests using Vitest — from simple assertions to mocking dependencies. Understand the testing pyramid and adopt a test-driven workflow."
estimatedTime: "1.5 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 5-8 completed"
  - "Comfortable with modules and functions"
learningObjectives:
  - "Set up Vitest for a JavaScript project"
  - "Write unit tests with describe, it, and expect"
  - "Mock functions and modules to isolate test targets"
  - "Apply the red-green-refactor TDD cycle"
keyConcepts:
  - "Testing Pyramid (unit, integration, E2E)"
  - "Vitest Setup & Configuration"
  - "Assertions (expect, toBe, toEqual)"
  - "Mock Functions & Modules"
  - "Test-Driven Development (TDD)"
---

## Why Test?

Manual testing is slow, error-prone, and doesn't scale. Automated tests:

- Catch regressions immediately
- Document how your code should behave
- Give you confidence to refactor
- Prevent bugs from reaching production

## The Testing Pyramid

1. **Unit tests** — Test individual functions/classes in isolation
2. **Integration tests** — Test how modules work together
3. **E2E tests** — Test the full system from the user's perspective

Most of your tests should be unit tests.

## Setting Up Vitest

```bash
npm install -D vitest
```

In `package.json`, add:

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

## Writing Your First Test

```javascript
// math.js
export function add(a, b) {
  return a + b;
}

// math.test.js
import { describe, it, expect } from "vitest";
import { add } from "./math";

describe("add", () => {
  it("adds two positive numbers", () => {
    expect(add(2, 3)).toBe(5);
  });

  it("adds negative numbers", () => {
    expect(add(-1, -1)).toBe(-2);
  });

  it("adds zero", () => {
    expect(add(5, 0)).toBe(5);
  });
});
```

## Common Assertions

```javascript
expect(value).toBe(42);            // Strict equality (===)
expect(value).toEqual({ a: 1 });   // Deep equality
expect(value).toBeTruthy();
expect(value).toBeFalsy();
expect(value).toBeNull();
expect(value).toBeUndefined();
expect(value).toBeDefined();
expect(value).toContain("abc");    // Arrays and strings
expect(value).toThrow();           // Functions that throw
```

## Mocking

Isolate the code you're testing by replacing dependencies:

```javascript
import { describe, it, expect, vi } from "vitest";
import { fetchUser } from "./api";

// Mock the entire module
vi.mock("./database", () => ({
  query: vi.fn().mockResolvedValue([{ id: 1, name: "Alice" }]),
}));

it("fetches a user by ID", async () => {
  const user = await fetchUser(1);
  expect(user.name).toBe("Alice");
});
```

## Test-Driven Development (TDD)

The TDD cycle:

1. **Red** — Write a failing test
2. **Green** — Write the minimum code to make it pass
3. **Refactor** — Improve the code while keeping tests green

## Key Takeaways

- Unit tests test one thing in isolation
- Vitest is fast, modern, and Jest-compatible
- Use `describe` to group tests, `it` for individual cases
- Mock external dependencies to isolate your tests
- TDD leads to better design and fewer bugs
- Run tests often — ideally on every save
