---
description: "JavaScript has evolved rapidly. Learn the modern syntax that professional developers use daily — import/export modules, the class syntax for object-oriented programming, enhanced object literals, and handy syntax sugar."
estimatedTime: "1.5 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapter 5 completed"
learningObjectives:
  - "Import and export code using ES modules"
  - "Define classes with constructor, methods, and inheritance"
  - "Use enhanced object literals and computed property names"
  - "Understand how modules help organize large codebases"
keyConcepts:
  - "ES Modules (import / export)"
  - "Class Syntax & Inheritance"
  - "Enhanced Object Literals"
  - "Computed Property Names"
  - "Optional Chaining (?.)"
  - "Nullish Coalescing (??)"
---

## ES Modules

ES6 introduced a standard module system:

```javascript
// math.js
export function add(a, b) {
  return a + b;
}

export const PI = 3.14159;

// app.js
import { add, PI } from "./math.js";
console.log(add(2, 3));  // 5
```

### Default vs. Named Exports

```javascript
// Named export (multiple per file)
export const foo = "foo";
export function bar() {}

// Default export (one per file)
export default class Calculator {}

// Importing
import Calculator, { foo, bar } from "./calculator.js";
```

## Classes

ES6 classes are syntactic sugar over JavaScript's prototype-based inheritance:

```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    console.log(`${this.name} makes a sound.`);
  }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name);  // Call parent constructor
    this.breed = breed;
  }

  speak() {
    console.log(`${this.name} barks!`);
  }
}

const buddy = new Dog("Buddy", "Golden Retriever");
buddy.speak();  // "Buddy barks!"
```

## Enhanced Object Literals

Shorthand syntax for common patterns:

```javascript
const name = "Alice";
const age = 30;

// Shorthand properties (when key === variable name)
const user = { name, age };

// Shorthand methods
const calculator = {
  add(a, b) { return a + b; },  // No need for ": function"
  subtract(a, b) { return a - b; }
};
```

## Computed Property Names

Dynamic property names using expressions:

```javascript
const key = "dynamicKey";
const obj = {
  [key]: "dynamic value",
  [`${key}2`]: "another value"
};
// { dynamicKey: "dynamic value", dynamicKey2: "another value" }
```

## Optional Chaining

Safely access nested properties without checking each level:

```javascript
const user = {
  profile: {
    // address is missing
  }
};

// Without optional chaining — error!
// user.profile.address.city

// With optional chaining — returns undefined
const city = user?.profile?.address?.city;
```

## Nullish Coalescing

Provide defaults only for `null` or `undefined` (not for other falsy values):

```javascript
const count = 0;
const message = "";

// || treats all falsy values the same
console.log(count || 10);    // 10 (but 0 is a valid count!)
console.log(message || "Hi"); // "Hi" (but empty string is valid!)

// ?? only kicks in for null/undefined
console.log(count ?? 10);    // 0 (correct!)
console.log(message ?? "Hi"); // "" (correct!)
```

## Key Takeaways

- ES modules are the standard for organizing code
- Classes are syntactic sugar over prototypes
- Enhanced object literals reduce boilerplate
- Optional chaining prevents "cannot read property of undefined" errors
- Nullish coalescing distinguishes between falsy and null/undefined
- Computed property names enable dynamic object keys
