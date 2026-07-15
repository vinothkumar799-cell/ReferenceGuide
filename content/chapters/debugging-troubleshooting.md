---
title: Debugging & Troubleshooting
subtitle: Systematic Techniques to Find and Fix Bugs Fast
description: Develop a systematic debugging methodology. Read stack traces, use browser DevTools and VS Code debugger, leverage logging and telemetry, apply git bisect, and use AI agents to diagnose issues. Master the art of reproducing, isolating, and fixing bugs.
estimatedTime: "2-3 hours"
difficulty: Beginner
prerequisites:
  - Chapters 1-6 completed
  - Working application (frontend + backend)
learningObjectives:
  - Apply a systematic debugging process: reproduce, isolate, fix, verify
  - Read and interpret stack traces and error messages
  - Use browser DevTools (Network, Console, Sources, Performance)
  - Set breakpoints and inspect state with VS Code debugger
  - Use git bisect to find the commit that introduced a bug
  - Write effective prompts for AI-assisted debugging
keyConcepts:
  - Debugging Methodology
  - Stack Trace Reading
  - Browser DevTools Mastery
  - VS Code Debugger
  - Rubber Duck Debugging
  - git bisect
  - Logging-Driven Debugging
  - AI-Assisted Bug Diagnosis
---

# Chapter 20: Debugging & Troubleshooting

## Systematic Techniques to Find and Fix Bugs Fast

---

### Learning Objectives

By the end of this chapter, you will be able to:
- Apply a systematic debugging process: reproduce, isolate, fix, verify
- Read and interpret stack traces and error messages
- Use browser DevTools (Network, Console, Sources, Performance)
- Set breakpoints and inspect state with VS Code debugger
- Use git bisect to find the commit that introduced a bug
- Write effective prompts for AI-assisted debugging

---

### Time Estimate: 2-3 hours

### Prerequisites
- Chapters 1-6 completed
- A working application (frontend + backend)
- VS Code installed

---

## 14.1 The Debugging Mindset

Bugs are not failures — they are **information**. Every error message tells you something specific about what your system expects versus what it received.

### The Four-Step Debugging Process

```
1. REPRODUCE ──► 2. ISOLATE ──► 3. FIX ──► 4. VERIFY
     │                │             │           │
     └─ Trigger       └─ Find the   └─ Apply    └─ Confirm
        the bug          root cause   the fix      it's gone
                       └─ Narrow the
                          scope
```

**Step 1: Reproduce**
- What exact steps trigger the bug?
- Does it happen every time or intermittently?
- What's the minimal test case?

**Step 2: Isolate**
- Which layer? (frontend, backend, database, network)
- Which function or component?
- What's the specific failing input?

**Step 3: Fix**
- Write the fix with a regression test
- Understand *why* the fix works, don't just cargo-cult

**Step 4: Verify**
- Does the bug still reproduce?
- Did you break anything else? (Run the test suite)

### Rubber Duck Debugging

Explain the problem out loud to a rubber duck (or a colleague, or your AI agent). The act of explaining often reveals the gap in your understanding.

> "The form submits, but the data doesn't appear in the database. The API returns 200, but... wait, the API returns 200 even when validation fails because I forgot to add the validation middleware."

### Prompting Your AI Agent

```
I'm debugging an issue and need help applying the four-step process.

Bug: [describe the bug]
Steps to reproduce: [what you've tried so far]
Expected behavior: [what should happen]
Actual behavior: [what actually happens]

Guide me through the process. Start with reproduction, then help me isolate.
Don't jump to fixes yet — help me gather evidence first.
```

---

## 14.2 Reading Stack Traces

A stack trace is a breadcrumb trail of every function call that led to the error.

### Anatomy of a Stack Trace

```
TypeError: Cannot read properties of undefined (reading 'email')
    at UserCard (webpack:///src/components/UserCard.tsx:25:12)
    at renderWithHooks (webpack:///node_modules/react-dom/...:16345:18)
    at updateFunctionComponent (webpack:///node_modules/react-dom/...:19588:20)
    at beginWork (webpack:///node_modules/react-dom/...:21678:16)
    at beginWork$1 (webpack:///node_modules/react-dom/...:27423:14)
    at performUnitOfWork (webpack:///node_modules/react-dom/...:26657:12)
```

| Part | What it tells you |
|------|-------------------|
| Error type | `TypeError`, `ReferenceError`, `SyntaxError` |
| Error message | `Cannot read properties of undefined (reading 'email')` |
| Top frame | **Your code** that caused the error (`UserCard.tsx:25:12`) |
| Middle frames | React internals (usually ignore these) |
| Bottom frames | Event loop entry points |

### How to Read It

1. **Find your file** in the top frame — that's where the error occurred
2. **Check the line number** — `UserCard.tsx:25:12` means line 25, column 12
3. **Read the error message** — `reading 'email'` means you tried `something.email` where `something` was `undefined`
4. **Trace backward** — what variable should have had the user object?

### Common Error Types

| Error | Meaning | Likely Cause |
|-------|---------|-------------|
| `TypeError: Cannot read properties of undefined` | You accessed a property on `undefined` | Failed API call, missing prop, null state |
| `TypeError: x is not a function` | You called `()` on a non-function | Wrong import, undefined callback |
| `ReferenceError: x is not defined` | Variable doesn't exist | Typo, missing import, scope issue |
| `SyntaxError: Unexpected token` | JSON or JS parse error | Invalid JSON from API, missing comma |
| `RangeError: Maximum call stack size exceeded` | Infinite recursion | Missing base case in recursion |
| `NetworkError: Failed to fetch` | HTTP request failed | CORS, network down, wrong URL |

### AI-Assisted Stack Trace Analysis

```
Here's a stack trace from my application:

[paste stack trace]

Explain:
1. What type of error is this?
2. Which file in my project is the likely source?
3. What does the error message mean in plain English?
4. What are three possible causes, ordered by likelihood?
```

---

## 14.3 Browser DevTools

Your browser's developer tools are the most powerful debugging instrument for frontend code.

### Opening DevTools

| Browser | Shortcut |
|---------|----------|
| Chrome | `F12` or `Ctrl+Shift+I` |
| Firefox | `F12` or `Ctrl+Shift+I` |
| Edge | `F12` or `Ctrl+Shift+I` |

### Console Tab

```javascript
// Log levels
console.log('Basic info');         // General information
console.info('Notable event');     // Informational messages
console.warn('Deprecated API');    // Warnings (yellow)
console.error('API call failed');  // Errors (red)

// Structured logging
console.log('User data:', user);   // Object inspection
console.table(users);              // Tabular data
console.group('Form validation');
console.log('Email:', email);
console.log('Password:', password);
console.groupEnd();

// Performance
console.time('API call');
await fetchUsers();
console.timeEnd('API call');
```

### Network Tab

The Network tab shows every HTTP request your page makes.

What to look for:

| Column | What it reveals |
|--------|----------------|
| Status | `200` = OK, `404` = Not Found, `500` = Server Error, `401` = Unauthorized |
| Method | `GET`, `POST`, `PUT`, `DELETE` |
| Time | How long each request took |
| Size | Response payload size |

**Key DevTools workflow for API bugs:**

1. Open the Network tab
2. Reproduce the bug
3. Find the failing request (red status or long duration)
4. Click on it and check:
   - **Headers**: Correct URL? Correct method? Correct auth token?
   - **Payload**: Did you send the right data?
   - **Response**: What did the server return? Is it what you expected?

### Sources Tab (Debugger)

The Sources tab contains the full source code debugger. You can:
- Set breakpoints by clicking line numbers
- Step through code line by line
- Inspect variable values
- Watch expressions

### Elements Tab

The Elements tab shows the live DOM. Use it to:
- Inspect component structure
- Check CSS styles and computed values
- Edit HTML/CSS live (temporary, for testing)
- Check accessibility properties

### Performance Tab

Use the Performance tab to debug slow rendering:
1. Record a session
2. Look for long frames (red bars)
3. Identify which functions take the longest
4. Check for layout thrashing or unnecessary re-renders

### Prompting Your AI Agent

```
I'm debugging a frontend issue.

Problem: [describe what's wrong]
What I see in the Network tab: [describe requests/statuses]
What I see in the Console: [paste any errors]
What I see in the Elements tab: [describe the DOM state]

What should I check next in DevTools to narrow down the cause?
```

---

## 14.4 VS Code Debugger

The VS Code debugger lets you set breakpoints, step through code, and inspect variables — all without leaving your editor.

### Setting Up Launch Configurations

Create a `.vscode/launch.json` in your project:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: Full Stack",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev",
      "serverReadyAction": {
        "pattern": "started on urls:\\s+(https?://[^\\s]+)",
        "uriFormat": "%s",
        "action": "debugWithChrome"
      }
    },
    {
      "name": "Next.js: Server Only",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    },
    {
      "name": "Node.js: Current File",
      "type": "node",
      "request": "launch",
      "program": "${file}",
      "runtimeArgs": ["--loader", "tsx"]
    }
  ]
}
```

### Debugging Workflow

1. **Set a breakpoint** — Click the gutter next to a line number (red dot)
2. **Start debugging** — Press `F5` or go to Run → Start Debugging
3. **Trigger the code path** — Interact with your app to hit the breakpoint
4. **Inspect state** — Hover over variables, or check the VARIABLES pane
5. **Step through**:
   - `F10` — Step over (next line, don't enter functions)
   - `F11` — Step into (enter function calls)
   - `Shift+F11` — Step out (return from current function)
6. **Evaluate expressions** — The DEBUG CONSOLE lets you type arbitrary JavaScript in the current context

### Conditional Breakpoints

Right-click a breakpoint and set a condition:

```
// Only break when this condition is true
user.role === 'admin' && page > 3
```

This is invaluable for bugs that only happen with specific data.

### Logpoints

Instead of `console.log()`, set a logpoint:
- Right-click the gutter → Add Logpoint
- Type the expression to log: `"User loaded:", user.email`
- The message appears in the debug console without modifying your code

### Prompting Your AI Agent

```
I'm using VS Code debugger to investigate a bug.

Bug: [describe]
File: [path to file]
I have a breakpoint at line [X]. When I hit it:
- Variable A is: [value]
- Variable B is: [value]
- The function was called with: [args]

What should I check next? What do these values suggest?
```

---

## 14.5 Logging-Driven Debugging

Sometimes you can't use a debugger (production, serverless, intermittent bugs). Structured logging is your alternative.

### Log Levels in Production

```typescript
const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 } as const;

class Logger {
  private level: number;

  constructor(level: keyof typeof LOG_LEVELS = 'info') {
    this.level = LOG_LEVELS[level];
  }

  debug(context: string, message: string, data?: Record<string, unknown>) {
    if (this.level <= LOG_LEVELS.debug) {
      console.log(JSON.stringify({ level: 'debug', context, message, data, timestamp: new Date().toISOString() }));
    }
  }

  info(context: string, message: string, data?: Record<string, unknown>) {
    if (this.level <= LOG_LEVELS.info) {
      console.log(JSON.stringify({ level: 'info', context, message, data, timestamp: new Date().toISOString() }));
    }
  }

  warn(context: string, message: string, data?: Record<string, unknown>) {
    if (this.level <= LOG_LEVELS.warn) {
      console.warn(JSON.stringify({ level: 'warn', context, message, data, timestamp: new Date().toISOString() }));
    }
  }

  error(context: string, message: string, error?: unknown, data?: Record<string, unknown>) {
    if (this.level <= LOG_LEVELS.error) {
      console.error(JSON.stringify({
        level: 'error',
        context,
        message,
        error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
        data,
        timestamp: new Date().toISOString(),
      }));
    }
  }
}

export const logger = new Logger(process.env.LOG_LEVEL as keyof typeof LOG_LEVELS ?? 'info');
```

### What to Log

| Situation | What to Log |
|-----------|-------------|
| Function entry/exit | Arguments, return value, duration |
| API calls | URL, method, status, response time |
| Database queries | Query text, params, result count, duration |
| User actions | Action type, user ID, target resource |
| Error states | Error message, stack trace, relevant state |

### What NOT to Log

- Passwords, tokens, API keys, or secrets
- PII (personally identifiable information) unless absolutely necessary
- Large payloads (truncate to 1KB max)

### Structured Log Queries

With JSON-structured logs, you can query them like a database:

```bash
# Find all errors in the last hour
kubectl logs --since=1h pod/my-app | grep '"level":"error"'

# Find all requests to /api/users that took more than 1 second
kubectl logs pod/my-app | grep '/api/users' | grep -v '"duration":[0-9]\.[0-9]'

# Count occurrences by context
kubectl logs pod/my-app | grep '"level":"error"' | python -c "import sys,json; [print(json.loads(l)['context']) for l in sys.stdin]" | sort | uniq -c
```

### Prompting Your AI Agent

```
I need to add logging to debug an issue in production.

File: [path]
Function: [name]
Input values: [describe]
Suspected issue: [describe]

Generate logging statements that:
1. Log the function entry with key parameters
2. Log the result or error
3. Include a unique correlation ID for tracing
4. Use structured JSON format

The log level should be 'debug' for entry/exit and 'error' for failures.
```

---

## 14.6 Git Bisect

When a bug exists but you don't know which commit introduced it, `git bisect` performs a binary search through your commit history.

### The Workflow

```bash
# Step 1: Start bisect
git bisect start

# Step 2: Mark the current commit as bad
git bisect bad

# Step 3: Mark an old commit (known working) as good
git bisect good <commit-hash-or-tag>

# Step 4: Git checks out a middle commit.
#        Test it. Mark it good or bad:
git bisect good   # If bug doesn't exist here
git bisect bad    # If bug exists here

# Step 5: Repeat step 4 until git identifies the first bad commit

# Step 6: End the bisect
git bisect reset
```

### Automating Bisect

Write a script that tests for the bug, then let bisect run automatically:

```bash
# Create a test script: test-bug.sh
#!/bin/bash
npm run build 2>/dev/null
npm run test -- --testPathPattern="bug-test" 2>/dev/null
```

```bash
# Run automated bisect
git bisect start
git bisect bad
git bisect good v1.0.0
git bisect run ./test-bug.sh
```

### Bisect Tips

- **Start with a known good commit** — a tag like `v1.0.0` or a commit from last week
- **Keep bisect sessions short** — 100 commits requires ~7 steps, 1000 commits ~10 steps
- **Use `git bisect skip`** if a commit can't be tested (broken build unrelated to your bug)
- **Visualize with `git bisect log`** to see the history of your bisect session

### Prompting Your AI Agent

```
I need to find which commit introduced a bug.

- The bug is: [describe]
- Current commit (bad): [hash or branch]
- Last known good: [tag or hash, e.g., v2.1.0]

Generate a bash bisect script that:
1. Builds the project
2. Runs [specific test or curl command to verify the bug]
3. Exits with 0 if the bug is absent (good), non-zero if present (bad)
```

---

## 14.7 Common Bug Patterns

Recognizing common bug patterns speeds up diagnosis.

### The Off-by-One Error

```typescript
// Bug: Loop runs one too many times
for (let i = 0; i <= items.length; i++) {  // Should be i < items.length
  console.log(items[i]);  // undefined on last iteration
}

// Bug: Slice end parameter
items.slice(0, items.length - 1);  // Missing last item
```

### The Async/Await Gap

```typescript
// Bug: Forgot await
const users = fetchUsers();  // Returns Promise, not array
console.log(users.length);   // undefined

// Fix
const users = await fetchUsers();
```

### The Stale Closure

```typescript
// Bug: Closure captures old value
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);  // Prints 3, 3, 3
}

// Fix: Use let or IIFE
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);  // Prints 0, 1, 2
}
```

### The N+1 Query

```typescript
// Bug: One query per item
const posts = await prisma.post.findMany();
for (const post of posts) {
  const author = await prisma.user.findUnique({  // N queries!
    where: { id: post.authorId },
  });
}

// Fix: Include relation
const posts = await prisma.post.findMany({
  include: { author: true },
});
```

### The Missing Key Prop

```typescript
// Bug: No key prop causes re-render issues
{items.map(item => <ListItem data={item} />)}

// Fix
{items.map(item => <ListItem key={item.id} data={item} />)}
```

### The Incorrect Dependency Array

```typescript
// Bug: Missing dependency
useEffect(() => {
  fetchUser(userId);
}, []);  // Should include userId

// Fix
useEffect(() => {
  fetchUser(userId);
}, [userId]);
```

### Prompting Your AI Agent

```
I think I have a [pattern name, e.g., "stale closure" or "N+1 query"] bug.

Code:
```[language]
[paste relevant code]
```

Can you confirm if this matches the pattern and suggest the fix?
```

---

## 14.8 AI-Assisted Debugging

Your AI agent can be an effective debugging partner — if you give it the right information.

### What to Include in Your Debugging Prompt

| Information | Why It Matters |
|-------------|---------------|
| Expected behavior | What *should* happen |
| Actual behavior | What *does* happen (error message, wrong output) |
| Steps to reproduce | Exact steps so the agent can reason about the flow |
| Relevant code | The specific function or component |
| Input data | What data triggers the bug |
| Recent changes | What did you change before it broke? |

### Bad vs Good Debugging Prompts

**Bad:**
> "My login form doesn't work. Help."

**Good:**
> "The login form at `/login` shows 'Invalid credentials' even with valid email/password.
>
> Expected: User should be redirected to `/dashboard` with a 200 response.
> Actual: POST /api/auth/login returns 401 `{ error: 'Invalid credentials' }`.
>
> Relevant code in `app/api/auth/login/route.ts`:
> ```typescript
> [paste code]
> ```
>
> The database has a user with email `test@example.com`. The password was set using the register endpoint. What could cause this mismatch?"

### The AI Debugging Workflow

```
1. Describe the bug clearly (expected vs actual)
2. Share the error message and stack trace
3. Share the relevant code (not the entire file)
4. Share the input data
5. Ask specific questions
6. Try the suggested fix
7. Report back what happened
```

### Prompting Your AI Agent

```
You are a senior developer debugging an issue. I'll provide information, and you'll
ask me targeted questions to narrow down the cause. Don't suggest fixes until
we've isolated the root cause.

Bug: [describe]
Expected: [what should happen]
Actual: [what happens]
Relevant code: [paste]

Start by asking me 2-3 clarifying questions.
```

---

## 14.9 Chapter Verification

Run these checks to verify you've completed the chapter:

```bash
# Check 1: You can read a stack trace
# Place a deliberate bug and check the error:
grep -r "TypeError\|ReferenceError\|SyntaxError" src/ --include="*.ts" --include="*.tsx"

# Check 2: DevTools knowledge
# Open your app in Chrome, open DevTools (F12)
# Can you find the Network tab and see API requests?

# Check 3: VS Code debugger configured
test -f .vscode/launch.json && echo "Debug config exists"

# Check 4: Structured logging
grep -r "JSON.stringify.*level.*timestamp" src/ --include="*.ts"

# Check 5: Git bisect knowledge
git bisect --help | head -5
```

---

## Summary

Debugging is a learnable skill, not a magical talent:

- **Systematic process**: Reproduce → Isolate → Fix → Verify
- **Stack traces**: Read from top to bottom, find your file first
- **DevTools**: Console for logs, Network for API calls, Sources for breakpoints
- **VS Code debugger**: Breakpoints, conditional breakpoints, logpoints, step through
- **Structured logging**: JSON logs are queryable in production
- **Git bisect**: Binary search through history to find the breaking commit
- **Pattern recognition**: Off-by-one, async gaps, stale closures, N+1 queries
- **AI assistance**: Provide expected vs actual, relevant code, and specific questions

The best debuggers aren't the ones who never introduce bugs — they're the ones who have a reliable process for finding and fixing them.
