---
title: Vitest
category: Testing
difficulty: Intermediate
---

# Vitest — Blazing-Fast Unit Testing

## What It Is

Vitest is a next-generation test runner for JavaScript/TypeScript, designed from the ground up for speed. Powered by Vite under the hood, it leverages native ESM, esbuild, and the browser-compatible Web Worker API to run tests nearly instantaneously — even on large codebases.

Vitest provides a **Jest-compatible API** (`describe`, `it`, `expect`, `vi.mock`), meaning you can migrate an existing Jest project with minimal changes. But it runs 10–20x faster than Jest in watch mode thanks to Vite's HMR (Hot Module Replacement) architecture.

## Why It's Used in This Textbook

Chapter 7 (Testing & Quality Gates) uses Vitest as the primary unit testing framework:

- **Unit tests** verify individual functions, components, and utilities in isolation
- **Mocking** isolates the unit under test from external dependencies (database, API, file system)
- **Code coverage** reports identify untested branches and functions
- **Snapshot testing** detects unintended UI/output changes
- **Vitest UI** provides a rich browser-based test dashboard for debugging

It pairs with **Playwright** (Chapter 7) for end-to-end testing and **ESLint/Prettier** for linting/formatting quality gates.

## Key Concepts

### Unit Tests

A unit test validates a single "unit" of code — typically a function or a module — in isolation. Vitest makes writing unit tests straightforward:

```typescript
// sum.ts
export function sum(a: number, b: number): number {
  return a + b;
}

// sum.test.ts
import { describe, it, expect } from 'vitest';
import { sum } from './sum';

describe('sum', () => {
  it('adds two positive numbers', () => {
    expect(sum(2, 3)).toBe(5);
  });

  it('handles negative numbers', () => {
    expect(sum(-1, -1)).toBe(-2);
  });

  it('handles zero', () => {
    expect(sum(0, 5)).toBe(5);
  });
});
```

Run tests with:

```bash
npx vitest          # run once
npx vitest --watch  # watch mode (default)
npx vitest run      # run once (CI-friendly)
```

### Mocking (vi.mock)

Mocking replaces real implementations with fake versions so you can test a unit in isolation without hitting databases, APIs, or the filesystem.

```typescript
// user-service.ts
import { db } from './database';

export async function getUser(id: string) {
  const user = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  return user;
}

// user-service.test.ts
import { describe, it, expect, vi } from 'vitest';
import { getUser } from './user-service';

vi.mock('./database', () => ({
  db: {
    query: vi.fn(),
  },
}));

describe('getUser', () => {
  it('returns the user from the database', async () => {
    const { db } = await import('./database');
    const mockUser = { id: '1', name: 'Alice' };
    (db.query as ReturnType<typeof vi.fn>).mockResolvedValue([mockUser]);

    const result = await getUser('1');
    expect(result).toEqual([mockUser]);
    expect(db.query).toHaveBeenCalledWith(
      'SELECT * FROM users WHERE id = $1',
      ['1']
    );
  });
});
```

Mocking utilities:

| Function | Purpose |
|----------|---------|
| `vi.fn()` | Creates a mock function (spy) |
| `vi.mock()` | Replaces an entire module with a mock |
| `vi.spyOn()` | Wraps an existing method on an object |
| `vi.stubGlobal()` | Mocks global objects like `fetch`, `localStorage` |
| `vi.useFakeTimers()` | Replaces timers (`setTimeout`, `Date.now`) for time-dependent code |

### Code Coverage

Vitest supports built-in code coverage through `c8` or `istanbul`. It reports how much of your code is exercised by tests.

Configure in `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'istanbul',       // or 'c8'
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/**/*.spec.ts'],
      thresholds: {
        branches: 80,
        functions: 85,
        lines: 85,
        statements: 85,
      },
    },
  },
});
```

```bash
npx vitest --coverage
```

Run with `--coverage` to see a summary in the terminal and open `coverage/index.html` in a browser for a detailed breakdown.

### Snapshot Testing

Snapshots capture the output of a function at a point in time. When you run tests, Vitest compares the current output against the stored snapshot. This is especially useful for React component rendering.

```typescript
// Button.test.tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('matches snapshot', () => {
    const { container } = render(<Button label="Click me" variant="primary" />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
```

When a snapshot changes intentionally (you updated the component), update snapshots with:

```bash
npx vitest --update
```

Use snapshots judiciously — they complement explicit assertions but should not replace them.

### Vitest UI

Vitest UI is a browser-based dashboard that makes debugging tests visual. It shows test results with timing, file navigator, error stack traces, and a **click-to-run** interface.

```bash
npx vitest --ui
```

Opens at `http://localhost:51204/`. Features:

- Filter tests by status (pass, fail, pending)
- View source code alongside test output
- Rerun individual tests or files without restarting
- Watch mode with HMR — tests update as you edit code

### In-source Testing

Vitest supports writing tests directly alongside the source code using `if (import.meta.vitest)`. This is useful for small utilities where maintaining separate test files feels heavy.

```typescript
// math.ts
export function double(x: number): number {
  return x * 2;
}

if (import.meta.vitest) {
  const { describe, it, expect } = import.meta.vitest;
  describe('double', () => {
    it('doubles a number', () => {
      expect(double(3)).toBe(6);
    });
  });
}
```

Configure in `vitest.config.ts`:

```typescript
export default defineConfig({
  test: {
    includeSource: ['src/**/*.ts'],
  },
});
```

The test code is stripped from production builds by Vite.

## Basic Usage Example

Set up Vitest in a new project:

```bash
# Install
npm install -D vitest

# Create a config file
npx vitest init
```

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
});
```

```bash
# Run tests
npx vitest

# With coverage
npx vitest --coverage

# With UI
npx vitest --ui
```

## Related Tools in This Textbook

| Tool | Relationship |
|------|-------------|
| **Playwright** | E2E testing (Chapter 7); complements Vitest unit tests |
| **ESLint** | Linting quality gate (Chapter 7); catches issues before tests run |
| **Prettier** | Formatting quality gate (Chapter 7); enforces code style |
| **React Testing Library** | Used alongside Vitest for component testing (Chapter 7) |
| **MSW (Mock Service Worker)** | API mocking for integration tests, pairs with Vitest |
