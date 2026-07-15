---
description: "Every program has bugs. Learn to handle errors gracefully with try/catch/finally, read stack traces like a pro, and use browser DevTools — breakpoints, watch expressions, and the debugger statement."
estimatedTime: "1 hour"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 5-6 completed"
learningObjectives:
  - "Throw and catch errors with try/catch/finally"
  - "Create custom error types"
  - "Use browser DevTools to set breakpoints and inspect state"
  - "Read and interpret stack traces"
keyConcepts:
  - "Error Object & Stack Trace"
  - "try / catch / finally"
  - "Custom Error Classes"
  - "Browser DevTools Debugger"
  - "console Methods (log, warn, error, table)"
  - "Debugger Statement"
---

## The Error Object

JavaScript has a built-in Error object:

```javascript
const error = new Error("Something went wrong");
console.log(error.message);    // "Something went wrong"
console.log(error.stack);      // Stack trace
```

## Try / Catch / Finally

```javascript
try {
  // Code that might throw
  const result = riskyOperation();
  console.log(result);
} catch (error) {
  // Handle the error
  console.error("Caught:", error.message);
} finally {
  // Always runs (cleanup)
  console.log("This always executes");
}
```

## Throwing Errors

You can throw errors intentionally:

```javascript
function divide(a, b) {
  if (b === 0) {
    throw new Error("Division by zero is not allowed");
  }
  return a / b;
}

try {
  divide(10, 0);
} catch (error) {
  console.error(error.message);
}
```

## Custom Error Classes

Create domain-specific errors:

```javascript
class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

try {
  throw new ValidationError("email", "Invalid email format");
} catch (error) {
  if (error instanceof ValidationError) {
    console.log(`Field "${error.field}": ${error.message}`);
  }
}
```

## Console Methods

```javascript
console.log("Standard log");
console.warn("Warning message");
console.error("Error message");
console.table([{ name: "Alice" }, { name: "Bob" }]);
console.time("timer");
// ... some operation
console.timeEnd("timer");  // "timer: 123ms"
```

## Debugger Statement

Pauses execution when DevTools is open:

```javascript
function complexCalculation(x, y) {
  debugger;  // Execution pauses here
  const result = x * y + x / y;
  return result;
}
```

## Key Takeaways

- Always wrap risky operations in try/catch
- The finally block runs regardless of success or failure
- Create custom error classes for domain-specific errors
- Use `debugger` statements and DevTools breakpoints for debugging
- The console is your best debugging tool — master its methods
- Read stack traces from bottom to top to trace the error origin
