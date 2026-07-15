---
description: "Welcome to JavaScript. Learn what makes JS unique — it runs everywhere from browsers to servers. Write your first program, understand the console, and discover how JavaScript engines turn your code into actions."
estimatedTime: "45 min"
difficulty: "Beginner"
prerequisites:
  - "None — start here!"
learningObjectives:
  - "Understand what JavaScript is and where it runs"
  - "Write and execute your first JavaScript program"
  - "Use the browser console and Node.js REPL"
  - "Explain how JS engines compile and execute code"
keyConcepts:
  - "JavaScript History & Ecosystem"
  - "Browser Console & Node.js REPL"
  - "JavaScript Engines (V8, SpiderMonkey)"
  - "Interpreted vs. Compiled"
  - "Writing Your First Script"
---

## A Brief History

JavaScript was created in 1995 by Brendan Eich in just 10 days. Despite its name, it has nothing to do with Java. Today it's one of the most widely used programming languages in the world, running on everything from smartwatches to servers.

## Where JavaScript Runs

- **Browsers**: Chrome, Firefox, Safari, Edge
- **Servers**: Node.js, Deno, Bun
- **Mobile apps**: React Native, Ionic
- **Desktop apps**: Electron, Tauri

## Your First Program

Open your browser's console (F12 or right-click → Inspect → Console) and type:

```javascript
console.log("Hello, JavaScript!");
```

Press Enter. You just ran your first JavaScript program.

## The Console is Your Friend

The console is a playground. You can type any JS expression and see the result immediately:

```javascript
2 + 2
"hello".toUpperCase()
Math.random()
```

## Node.js REPL

If you have Node.js installed, open your terminal and type `node`. You'll get a similar interactive environment:

```javascript
> console.log("Hello from Node.js")
Hello from Node.js
> 3 * 7
21
> .exit
```

## How JavaScript Runs

JavaScript code goes through these steps:

1. **Parsing**: The engine reads your code and builds a syntax tree
2. **Compilation**: Modern engines (V8) use JIT (Just-In-Time) compilation
3. **Execution**: The compiled code runs

This is why JavaScript feels fast despite being "interpreted."

## Key Takeaways

- JavaScript is everywhere — browsers, servers, mobile, desktop
- The console is the best place to experiment
- Modern JS engines compile code just-in-time for performance
- You don't need any special tools to start — just a browser
