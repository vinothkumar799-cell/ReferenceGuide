---
description: "JavaScript is not just for browsers. Learn Node.js basics, the npm ecosystem, how to read and write files, interact with the file system, and build real command-line tools."
estimatedTime: "2 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 5-8 completed"
  - "Modules and asynchronous JS"
learningObjectives:
  - "Understand the Node.js runtime and its built-in modules"
  - "Use npm to install, update, and manage dependencies"
  - "Read and write files using the fs module"
  - "Build a CLI tool that accepts arguments and flags"
keyConcepts:
  - "Node.js Runtime"
  - "npm & package.json"
  - "CommonJS vs. ES Modules"
  - "fs (File System) Module"
  - "path Module"
  - "process.argv & Command-Line Flags"
  - "Building CLI Tools"
---

## What is Node.js?

Node.js is a JavaScript runtime built on Chrome's V8 engine. It allows JavaScript to run outside the browser — on servers, desktops, and devices.

## package.json

The heart of every Node.js project:

```json
{
  "name": "my-cli-tool",
  "version": "1.0.0",
  "type": "module",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "test": "vitest"
  },
  "dependencies": {
    "chalk": "^5.3.0"
  },
  "devDependencies": {
    "vitest": "^1.0.0"
  }
}
```

## Working with npm

```bash
# Initialize a new project
npm init -y

# Install a dependency
npm install chalk

# Install a dev dependency
npm install -D vitest

# Install globally
npm install -g nodemon

# Update all dependencies
npm update
```

## Reading and Writing Files

```javascript
import fs from "fs/promises";

// Read a file
const data = await fs.readFile("./data.txt", "utf-8");

// Write a file
await fs.writeFile("./output.txt", "Hello, Node.js!");

// Append to a file
await fs.appendFile("./log.txt", "New log entry\n");

// Check if a file exists
try {
  await fs.access("./data.txt");
  console.log("File exists");
} catch {
  console.log("File does not exist");
}
```

## Working with Paths

```javascript
import path from "path";

const filePath = "./src/utils/helpers.js";

console.log(path.dirname(filePath));   // "./src/utils"
console.log(path.basename(filePath));  // "helpers.js"
console.log(path.extname(filePath));   // ".js"
console.log(path.parse(filePath));
// { root: "", dir: "./src/utils", base: "helpers.js", ext: ".js", name: "helpers" }
```

## Building a CLI Tool

```javascript
#!/usr/bin/env node

import fs from "fs/promises";
import path from "path";

const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case "init":
    await initProject(args[1]);
    break;
  case "build":
    await buildProject();
    break;
  default:
    console.log("Usage: mytool <command>");
    console.log("Commands: init, build");
}

async function initProject(name) {
  const dir = name || "my-project";
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, "index.js"), "// Your code here\n");
  console.log(`Project "${dir}" created!`);
}
```

## CommonJS vs. ES Modules

Node.js supports two module systems:

| Feature | ES Modules (import) | CommonJS (require) |
|---------|-------------------|-------------------|
| Syntax | `import x from "y"` | `const x = require("y")` |
| File type | `.mjs` or `"type": "module"` in package.json | `.cjs` or default |
| Top-level await | Yes | No |
| Tree-shaking | Supported | Limited |

## Key Takeaways

- Node.js runs JavaScript anywhere — not just in browsers
- npm is the largest package ecosystem in the world
- The `fs` module handles file system operations
- `process.argv` gives you command-line arguments
- Prefer ES modules (`import`/`export`) for new projects
- Always use the `fs/promises` API for async file operations
