---
description: "Give your programs decision-making power. Learn to branch with if/else and switch, repeat tasks with for and while loops, and write clean conditional logic that handles every edge case."
estimatedTime: "1 hour"
difficulty: "Beginner"
prerequisites:
  - "Chapter 2 completed"
learningObjectives:
  - "Write if/else and ternary conditional statements"
  - "Use switch statements for multi-way branching"
  - "Iterate with for, while, and do-while loops"
  - "Break and continue to control loop flow"
keyConcepts:
  - "if / else if / else"
  - "Ternary Operator"
  - "Switch Statement"
  - "for, while, do-while Loops"
  - "break & continue"
  - "Truthy & Falsy Values"
---

## Conditional Statements

The `if` statement lets you run code only when a condition is true:

```javascript
const age = 18;

if (age >= 18) {
  console.log("You can vote");
} else if (age >= 16) {
  console.log("You can drive");
} else {
  console.log("Too young");
}
```

## Truthy and Falsy

In JavaScript, every value is either "truthy" or "falsy". Falsy values are:

```javascript
false
0
"" (empty string)
null
undefined
NaN
```

Everything else is truthy. This is useful in conditions:

```javascript
const name = "";
if (name) {
  console.log("Name is:", name);  // Won't run for empty string
}
```

## Ternary Operator

A shorthand for simple if/else:

```javascript
const age = 20;
const status = age >= 18 ? "Adult" : "Minor";
```

## Switch Statement

For multiple specific values, use switch:

```javascript
const day = 3;

switch (day) {
  case 1:
    console.log("Monday");
    break;
  case 2:
    console.log("Tuesday");
    break;
  case 3:
    console.log("Wednesday");
    break;
  default:
    console.log("Unknown day");
}
```

## Loops

### For Loop

```javascript
for (let i = 0; i < 5; i++) {
  console.log(i);  // 0, 1, 2, 3, 4
}
```

### While Loop

```javascript
let i = 0;
while (i < 5) {
  console.log(i);
  i++;
}
```

### Do-While Loop

```javascript
let i = 0;
do {
  console.log(i);
  i++;
} while (i < 5);
```

## Break and Continue

- `break` exits the loop entirely
- `continue` skips to the next iteration

```javascript
for (let i = 0; i < 10; i++) {
  if (i === 3) continue;  // Skip 3
  if (i === 7) break;     // Stop at 7
  console.log(i);  // 0, 1, 2, 4, 5, 6
}
```

## Key Takeaways

- Use if/else for branching logic, switch for multiple specific values
- Understand truthy/falsy — it's a common source of bugs
- The ternary operator is great for simple conditions
- Use `break` to exit loops early, `continue` to skip iterations
- Prefer `for` when you know the count, `while` for condition-based loops
