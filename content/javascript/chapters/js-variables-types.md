---
description: "Master JavaScript variables and the type system. Understand the quirks of dynamic typing, the difference between let and const, and how to work with strings, numbers, booleans, null, and undefined."
estimatedTime: "1 hour"
difficulty: "Beginner"
prerequisites:
  - "Chapter 1 completed"
learningObjectives:
  - "Declare variables with let, const, and var and understand their differences"
  - "Identify and use JavaScript primitive types"
  - "Perform arithmetic, comparison, and logical operations"
  - "Understand type coercion and how to avoid common pitfalls"
keyConcepts:
  - "let vs. const vs. var"
  - "Primitive Types (string, number, boolean)"
  - "null vs. undefined"
  - "Type Coercion & NaN"
  - "Template Literals"
---

## Declaring Variables

JavaScript has three ways to declare variables:

```javascript
let name = "Alice";      // Can be reassigned
const age = 30;           // Cannot be reassigned
var oldWay = "avoid me";  // Old style, avoid in modern JS
```

**Rule of thumb**: Use `const` by default, `let` only when you need to reassign. Never use `var` in new code.

## Primitive Types

JavaScript has seven primitive types:

```javascript
// String
const greeting = "Hello";

// Number
const count = 42;
const price = 19.99;

// Boolean
const isActive = true;

// Undefined
let something;  // value is undefined

// Null
const empty = null;

// Symbol
const unique = Symbol("id");

// BigInt
const big = 9007199254740991n;
```

## Typeof Operator

Use `typeof` to check a value's type:

```javascript
typeof "hello"     // "string"
typeof 42          // "number"
typeof true        // "boolean"
typeof undefined   // "undefined"
typeof null        // "object" (this is a known JS bug!)
```

## Type Coercion

JavaScript automatically converts types in certain contexts. This can be surprising:

```javascript
"5" + 3     // "53" (number coerced to string)
"5" - 3     // 2   (string coerced to number)
"5" * "2"   // 10
"hello" - 1 // NaN (Not a Number)
```

## Template Literals

Modern way to work with strings:

```javascript
const name = "Alice";
const age = 30;

// Old way
console.log("My name is " + name + " and I am " + age);

// Template literal (use backticks)
console.log(`My name is ${name} and I am ${age}`);
```

## Key Takeaways

- Use `const` by default, `let` when you need to reassign
- JavaScript is dynamically typed — a variable can hold any type
- Be aware of type coercion — it can cause bugs
- Template literals with backticks make string interpolation clean
- `NaN` is the result of invalid math operations
