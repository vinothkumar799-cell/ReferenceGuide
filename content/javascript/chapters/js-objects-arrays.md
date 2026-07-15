---
description: "JavaScript objects and arrays are everywhere. Master object literals, bracket and dot notation, array methods (map, filter, reduce), and the transformative power of destructuring and spread/rest syntax."
estimatedTime: "1.5 hours"
difficulty: "Beginner"
prerequisites:
  - "Chapter 4 completed"
learningObjectives:
  - "Create and manipulate objects with dot and bracket notation"
  - "Use array methods: map, filter, reduce, forEach"
  - "Destructure objects and arrays for cleaner code"
  - "Use spread and rest operators effectively"
keyConcepts:
  - "Object Literals & Properties"
  - "Bracket vs. Dot Notation"
  - "Array Methods (map, filter, reduce)"
  - "Destructuring Assignment"
  - "Spread & Rest Operators"
  - "Mutability vs. Immutability"
---

## Objects

Objects store key-value pairs:

```javascript
const user = {
  name: "Alice",
  age: 30,
  isAdmin: false
};

// Dot notation
console.log(user.name);  // "Alice"

// Bracket notation (for dynamic keys)
const key = "age";
console.log(user[key]);  // 30
```

You can add, update, and delete properties:

```javascript
user.email = "alice@example.com";
user.age = 31;
delete user.isAdmin;
```

## Arrays

Arrays store ordered lists:

```javascript
const fruits = ["apple", "banana", "cherry"];

console.log(fruits[0]);     // "apple"
console.log(fruits.length);  // 3
```

## Essential Array Methods

### forEach

```javascript
fruits.forEach(fruit => console.log(fruit));
```

### map — transform every element

```javascript
const uppercased = fruits.map(f => f.toUpperCase());
// ["APPLE", "BANANA", "CHERRY"]
```

### filter — keep matching elements

```javascript
const longNames = fruits.filter(f => f.length > 5);
// ["banana", "cherry"]
```

### reduce — accumulate values

```javascript
const numbers = [1, 2, 3, 4];
const sum = numbers.reduce((total, n) => total + n, 0);
// 10
```

## Destructuring

Extract values from objects and arrays in one step:

```javascript
// Object destructuring
const user = { name: "Alice", age: 30 };
const { name, age } = user;

// Array destructuring
const colors = ["red", "green", "blue"];
const [first, second] = colors;
```

## Spread Operator

Spread expands arrays and objects:

```javascript
// Array spread
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2];  // [1, 2, 3, 4, 5, 6]

// Object spread (shallow copy + merge)
const defaults = { theme: "dark", lang: "en" };
const config = { ...defaults, lang: "fr" };
// { theme: "dark", lang: "fr" }
```

## Key Takeaways

- Objects use key-value pairs; access with dot or bracket notation
- Arrays use zero-based indexing
- `map`, `filter`, `reduce` are the bread and butter of array manipulation
- Destructuring makes code cleaner and less error-prone
- Spread operator is great for copying and merging arrays/objects
- Prefer immutability — create new arrays/objects instead of mutating
