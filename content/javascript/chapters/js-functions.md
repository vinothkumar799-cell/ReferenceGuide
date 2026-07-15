---
description: "Functions are the building blocks of JavaScript. Learn to declare and invoke functions, pass arguments, return values, and understand scope, closures, and the ubiquitous arrow function syntax."
estimatedTime: "1 hour"
difficulty: "Beginner"
prerequisites:
  - "Chapter 3 completed"
learningObjectives:
  - "Declare functions using function declarations and expressions"
  - "Use arrow functions and understand their lexical this binding"
  - "Explain variable scope (global, function, block)"
  - "Write functions with default parameters and rest parameters"
keyConcepts:
  - "Function Declarations & Expressions"
  - "Arrow Functions"
  - "Parameters & Arguments"
  - "Return Values"
  - "Scope (Global, Function, Block)"
  - "Hoisting"
---

## Function Declarations

The traditional way to define a function:

```javascript
function greet(name) {
  return `Hello, ${name}!`;
}

console.log(greet("Alice"));  // "Hello, Alice!"
```

Function declarations are **hoisted** — you can call them before their definition.

## Function Expressions

Functions can be assigned to variables:

```javascript
const greet = function(name) {
  return `Hello, ${name}!`;
};
```

These are NOT hoisted — you must define them before calling.

## Arrow Functions

Modern, concise syntax:

```javascript
const greet = (name) => {
  return `Hello, ${name}!`;
};

// Even shorter with implicit return
const greet = (name) => `Hello, ${name}!`;

// Single parameter — parentheses optional
const double = x => x * 2;

// No parameters — parentheses required
const sayHi = () => "Hi!";
```

## Parameters and Defaults

```javascript
function greet(name = "Guest", greeting = "Hello") {
  return `${greeting}, ${name}!`;
}

greet("Alice");           // "Hello, Alice!"
greet("Alice", "Hi");     // "Hi, Alice!"
greet();                  // "Hello, Guest!"
```

## Rest Parameters

Collect remaining arguments into an array:

```javascript
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

sum(1, 2, 3, 4);  // 10
```

## Scope

Three levels of scope in JavaScript:

```javascript
const global = "I'm global";

function myFunction() {
  const functionScoped = "I'm in the function";

  if (true) {
    let blockScoped = "I'm in this block";
    var notBlockScoped = "I'm NOT block scoped";
  }

  console.log(functionScoped);   // Works
  console.log(notBlockScoped);   // Works (var ignores blocks)
  // console.log(blockScoped);   // Error!
}
```

## Key Takeaways

- Use arrow functions for concise inline logic
- Use function declarations for named, hoisted functions
- `let` and `const` are block-scoped, `var` is function-scoped
- Default parameters make functions more robust
- Rest parameters (`...args`) collect remaining arguments
- Arrow functions have a different `this` binding (more on this later)
