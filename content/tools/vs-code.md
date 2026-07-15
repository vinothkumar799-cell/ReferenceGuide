---
title: VS Code
category: AI Tools
difficulty: Beginner
---

## What It Is

Visual Studio Code (VS Code) is a free, open-source code editor from Microsoft that has become the de facto standard for modern software development. Its power comes from an extensive extension ecosystem, deep language support via Language Server Protocol (LSP), and built-in tools like a debugger, terminal, and Git integration.

Throughout this textbook, VS Code is your primary development environment — the place where you write code, manage files, run commands, and interact with AI assistants.

## Why It's Used in This Textbook

| Reason | Detail |
|--------|--------|
| **AI extensions** | Kilo Code, Copilot, and other AI extensions integrate directly |
| **Built-in Git** | Stage, commit, diff, and push without leaving the editor |
| **Integrated terminal** | Run dev servers, tests, and build commands in one window |
| **Debugger** | Set breakpoints, inspect variables, step through code |
| **Settings Sync** | Keep your setup consistent across machines |
| **Free & cross-platform** | Runs on Windows, macOS, and Linux identically |

## Key Concepts

### Extensions & Marketplace

Extensions add functionality to VS Code. Press `Ctrl+Shift+X` to open the Extensions panel. The most important extensions for this textbook:

| Extension | Purpose |
|-----------|---------|
| **Kilo Code** | AI assistant for code generation, refactoring, explanation |
| **GitHub Copilot** | AI autocomplete for code |
| **ESLint** | Real-time linting for JavaScript/TypeScript |
| **Prettier** | Automatic code formatting |
| **GitLens** | Enhanced Git history and blame annotations |
| **Markdown Preview Mermaid** | Preview Mermaid diagrams in markdown files |
| **Thunder Client** | API testing inside VS Code |

Install an extension:

1. Click the Extensions icon or press `Ctrl+Shift+X`
2. Search for the extension name
3. Click "Install"
4. Some require reloading the window

### Settings Sync

Keep your extensions, keybindings, and settings identical across multiple machines.

1. Press `Ctrl+Shift+P` to open the command palette
2. Type "Turn on Settings Sync"
3. Sign in with GitHub or Microsoft account
4. Choose what to sync: Settings, Keybindings, Extensions, Snippets, UI State

To manually sync at any point: `Ctrl+Shift+P` → "Settings Sync: Sync Now"

### Keybindings Customization

VS Code has hundreds of keyboard shortcuts. You can view and customize them:

1. Press `Ctrl+K Ctrl+S` to open the Keybindings editor
2. Search for a command (e.g., "format document")
3. Click the pencil icon to change the keybinding
4. Double-click to add a new keybinding

Essential keybindings used in this textbook:

| Command | Windows/Linux | macOS |
|---------|---------------|-------|
| Command Palette | `Ctrl+Shift+P` | `Cmd+Shift+P` |
| Quick File Open | `Ctrl+P` | `Cmd+P` |
| Find in File | `Ctrl+F` | `Cmd+F` |
| Find in Project | `Ctrl+Shift+F` | `Cmd+Shift+F` |
| Toggle Terminal | `Ctrl+`` | `Cmd+`` |
| Format Document | `Shift+Alt+F` | `Shift+Option+F` |
| Multi-cursor | `Alt+Click` | `Option+Click` |
| Sidebar Toggle | `Ctrl+B` | `Cmd+B` |

### Integrated Terminal

The integrated terminal runs PowerShell (Windows), bash (macOS/Linux), or any configured shell directly inside VS Code.

- Open: `Ctrl+`` (backtick)
- Split terminal: `Ctrl+Shift+5`
- Create new terminal: `Ctrl+Shift+``
- Switch between terminals: `Ctrl+Tab` (when terminal is focused)

Typical workflow:

```bash
# Terminal 1: Dev server
npm run dev

# Terminal 2: Git operations
git status
git add .
git commit -m "feat: add search component"

# Terminal 3: Run tests
npm run test
```

### Debugger

VS Code's debugger lets you set breakpoints, step through code, and inspect variables without leaving the editor.

1. Open the file you want to debug
2. Click to the left of a line number to set a breakpoint (red dot)
3. Press `F5` to start debugging
4. Use the debug toolbar to step over (`F10`), step into (`F11`), or continue (`F5`)

For Node.js projects, create a `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug app",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

Common debug tasks:
- **Wall of watches**: Right-click variables to add them to the Watch panel
- **Conditional breakpoints**: Right-click a breakpoint, set condition like `x > 5`
- **Logpoints**: Breakpoints that don't pause but log a message to the console

### AI Extensions (Kilo Code, GitHub Copilot)

These are the primary way you interact with LLMs in this textbook.

**Kilo Code** provides an inline chat interface:

1. Select code in the editor
2. Press `Ctrl+Shift+I` to open inline chat
3. Type a request like "Refactor to use async/await" or "Add error handling"
4. Kilo Code shows a diff; accept or reject with buttons

**GitHub Copilot** provides autocomplete:

1. Start typing code
2. Copilot suggests greyed-out completions
3. Press `Tab` to accept, `Esc` to dismiss
4. Press `Ctrl+Enter` (Windows) or `Cmd+Enter` (macOS) to see alternative suggestions

### Workspace Trust

VS Code shows a "Restricted Mode" banner when you open files from untrusted folders. This disables some extensions for security. Click "Manage" → "Trust Workspace" to enable full functionality for your own projects.

## Basic Usage Example

### Setting Up a New Project

```bash
# Create a new project folder
mkdir my-project
cd my-project

# Open VS Code in this folder
code .

# Create a file from the terminal
New-Item -ItemType File -Path "index.js"   # Windows PowerShell
touch index.js                               # macOS/Linux
```

### Using Inline Chat (Kilo Code)

1. Press `Ctrl+Shift+I` to open the chat input
2. Type: "Create an Express.js server with two routes: GET /health and GET /api/items. Use port 3000."
3. Kilo Code generates the code and shows it as a diff
4. Click "Accept" to apply the changes to your file

### Running Multi-Terminal Workflows

```
[Terminal 1: dev server]
$ npm run dev
> Listening on http://localhost:3000

[Terminal 2: lint watcher]
$ npm run lint -- --watch

[Terminal 3: git]
$ git log --oneline -5
```

## Related Tools

- **Kilo Code** — AI assistant extension that uses Claude/GPT-4 under the hood
- **GitHub Copilot** — OpenAI-powered autocomplete extension
- **Git** — Version control integrated into VS Code's Source Control panel
- **Node.js / npm** — Runtime and package manager; run via integrated terminal
- **ESLint & Prettier** — Linting and formatting extensions described in your project's toolchain
