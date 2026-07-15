---
description: "Level up to professional-grade JavaScript. Learn how bundlers like Vite and Webpack work, understand module resolution and tree-shaking, and explore design patterns — module, observer, singleton — used in real production codebases."
estimatedTime: "2 hours"
difficulty: "Advanced"
prerequisites:
  - "Chapters 10-11 completed"
  - "Comfortable with modules and Node.js"
learningObjectives:
  - "Explain how Vite and Webpack bundle JavaScript modules"
  - "Configure Vite for a modern web project"
  - "Recognize and apply common JS design patterns"
  - "Follow production best practices for performance and security"
keyConcepts:
  - "Module Bundlers (Vite, Webpack, esbuild)"
  - "Tree-Shaking & Code Splitting"
  - "Design Patterns (Module, Singleton, Observer)"
  - "Environment Variables & Configuration"
  - "Linting (ESLint) & Formatting (Prettier)"
  - "Performance Best Practices"
---

## Why Bundle?

Browsers don't understand `import` statements from npm packages. Bundlers transform your modern JS code into a format browsers can execute efficiently.

## Vite

Vite is the modern replacement for Webpack — fast, simple, and built on esbuild:

```bash
npm create vite@latest my-app
cd my-app
npm install
npm run dev
```

### Key Features

- **Instant server start** — uses ESM natively during development
- **Fast hot module replacement** — updates without full reload
- **Optimized builds** — uses Rollup for production bundling

## Tree-Shaking

Tree-shaking eliminates unused code from your bundles:

```javascript
// utils.js
export function used() { return "used"; }
export function unused() { return "never imported"; }

// app.js
import { used } from "./utils.js";
// unused() will be removed from the final bundle
```

## Code Splitting

Split your bundle into smaller chunks loaded on demand:

```javascript
// Dynamic import — creates a separate chunk
const module = await import("./heavy-module.js");

// React lazy loading
const AdminPanel = React.lazy(() => import("./AdminPanel"));
```

## Common Design Patterns

### Module Pattern

Encapsulate private state:

```javascript
const counter = (() => {
  let count = 0;  // Private

  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count,
  };
})();
```

### Singleton Pattern

Ensure only one instance exists:

```javascript
class Database {
  static instance;

  constructor() {
    if (Database.instance) {
      return Database.instance;
    }
    this.connection = null;
    Database.instance = this;
  }

  connect() {
    this.connection = "connected";
  }
}
```

### Observer Pattern

Notify subscribers when state changes:

```javascript
class EventBus {
  constructor() {
    this.listeners = {};
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  emit(event, data) {
    this.listeners[event]?.forEach(cb => cb(data));
  }
}
```

## Linting and Formatting

```bash
npm install -D eslint prettier

# ESLint configuration (.eslintrc.json)
{
  "extends": ["eslint:recommended"],
  "rules": {
    "no-unused-vars": "error",
    "prefer-const": "error"
  }
}
```

## Key Takeaways

- Vite is the modern standard for building JS applications
- Tree-shaking removes dead code automatically
- Code splitting improves initial load times
- Design patterns solve common problems in reusable ways
- ESLint catches bugs, Prettier keeps code consistent
- Always use environment variables for configuration
- Profile before optimizing — measure, then improve
