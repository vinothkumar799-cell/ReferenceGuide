---
title: Setting Up Your Developer Environment
subtitle: VS Code, Node.js, Git, npm, and Your First Terminal Commands
description: Install and configure everything you need to write code. By the end of this chapter, you will have a running development environment and a working Hello World application.
estimatedTime: "1.5 hours"
difficulty: Beginner
prerequisites:
  - Chapters 1-3 completed
  - Admin access to your computer
  - 5 GB free disk space
learningObjectives:
  - Install and configure VS Code with essential extensions
  - Install Node.js and npm, understand what they do
  - Run basic terminal commands confidently
  - Install Git and configure your identity
  - Create and run your first JavaScript program
keyConcepts:
  - VS Code & IDE Setup
  - Node.js & npm
  - Package Managers (npm, yarn, pnpm)
  - Terminal Basics
  - Git Installation & Configuration
---

# Chapter 4: Setting Up Your Developer Environment

## 4.1 The Workbench Analogy

Imagine you're a carpenter. Before you build anything, you need a workbench (your code editor), a toolbox (your programming languages), a way to measure and track changes (version control), and a supplier for parts (package manager).

Your **developer environment** is this workbench. Setting it up properly means the difference between fighting your tools and focusing on building your app.

We'll install four things:
1. **VS Code** — Your text editor (the workbench)
2. **Node.js** — The JavaScript engine that runs your code (the power tools)
3. **npm** — The package manager that brings you pre-built parts (the parts supplier)
4. **Git** — Version control that tracks every change (the blueprint history)

## 4.2 Installing VS Code

VS Code (Visual Studio Code) is a code editor made by Microsoft. It's free, open-source, and the most popular code editor in the world.

**Installation steps:**

1. Go to `https://code.visualstudio.com`
2. Click the big "Download for Windows/Mac/Linux" button
3. Run the installer (accept all defaults)
4. Launch VS Code

**Essential Extensions** (install these immediately):

- **ESLint** — Catches JavaScript errors as you type
- **Prettier** — Auto-formats your code to be consistent
- **GitLens** — Shows who changed what and when
- **Material Icon Theme** — Adds icons to files so you can tell them apart
- **Tailwind CSS IntelliSense** — Auto-completes Tailwind class names

To install an extension: Click the Extensions icon on the left sidebar (or press `Ctrl+Shift+X`), search for the name, and click "Install."

## 4.3 Installing Node.js and npm

Node.js is a runtime that lets you run JavaScript outside of a web browser. npm (Node Package Manager) comes bundled with it.

**What is Node.js?** Think of it as a JavaScript engine that lives on your computer instead of inside Chrome. Before Node.js, JavaScript could only run in browsers. Now it powers servers, command-line tools, and even desktop apps.

**Installation:**

1. Go to `https://nodejs.org`
2. Download the "LTS" version (Long Term Support — the stable one)
3. Run the installer (accept all defaults)
4. Open a terminal and verify:

```
node --version
npm --version
```

You should see version numbers like `v22.x.x` and `10.x.x`.

## 4.4 Your First Terminal Commands

The terminal (also called command line) is where you'll run most of your developer tools. Think of it as a text-based interface to your computer — faster and more powerful than clicking through folders.

**Open the terminal:**
- **Windows:** Press `Win+R`, type `powershell`, press Enter
- **Mac:** Press `Cmd+Space`, type `terminal`, press Enter
- **VS Code:** Press `` Ctrl+` `` (backtick) to open the integrated terminal

**Essential commands:**

| Command | What It Does | Analogy |
|---------|-------------|---------|
| `pwd` | Print working directory — shows where you are | "Where am I?" |
| `ls` | List files in current directory | "What's in this room?" |
| `cd folder-name` | Change directory — move into a folder | "Go into the kitchen" |
| `cd ..` | Go up one directory | "Go back to the living room" |
| `mkdir new-folder` | Create a new folder | "Build a new room called 'new-folder'" |
| `touch file.js` | Create a new empty file | "Place a blank paper called 'file.js'" |
| `rm file.js` | Delete a file | "Throw away that paper" |
| `clear` | Clear the terminal screen | "Wipe the whiteboard" |

**Try it now:**

```bash
mkdir my-first-project
cd my-first-project
touch index.js
ls
```

You just created your first project directory!

## 4.5 Installing Git

Git is version control — like a time machine for your code. It saves snapshots of your work so you can go back to any previous version.

**Installation:**

1. Go to `https://git-scm.com/downloads`
2. Download the version for your operating system
3. Run the installer (accept all defaults)
4. Open a terminal and verify:

```bash
git --version
```

**Configure your identity** (Git needs to know who made changes):

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## 4.6 Package Managers: npm, yarn, pnpm

A package manager downloads and manages libraries (pre-written code) that you use in your projects.

- **npm** — Comes with Node.js. The default choice.
- **yarn** — Faster alternative by Facebook.
- **pnpm** — Even faster, saves disk space.

**We'll use npm in this book.** It's the most widely used and requires no extra installation.

**Basic npm commands:**

```bash
npm init -y            # Create a new project (creates package.json)
npm install express    # Install a package called 'express'
npm install -g nodemon # Install a package globally (available everywhere)
```

The `package.json` file is your project's manifest — it lists all the packages your project needs.

## 4.7 Your First Program

Let's write and run your first JavaScript program:

**Step 1:** Create a file called `hello.js` in your project folder:

```javascript
const greeting = 'Hello, World!';
console.log(greeting);

const currentHour = new Date().getHours();
const timeOfDay = currentHour < 12 ? 'morning' : 'afternoon';
console.log(`Good ${timeOfDay}!`);
```

**Step 2:** Run it with Node.js:

```bash
node hello.js
```

You should see:
```
Hello, World!
Good afternoon!
```

Congratulations — you just wrote and ran your first program!

---

## Key Takeaways

- VS Code is your code editor — install extensions to make it more powerful.
- Node.js lets you run JavaScript outside the browser. npm is its package manager.
- The terminal is a text-based interface to your computer — it's faster than clicking.
- Git is version control — a time machine for your code.
- `npm init`, `npm install`, and `node yourfile.js` are the three commands you'll use daily.

## Common Pitfalls

- ❌ Installing the wrong Node.js version — always get the LTS version, not the "Current" version.
- ❌ Forgetting to install Git before starting a project — configure your identity first.
- ❌ Using the terminal without understanding `pwd` and `cd` — run `pwd` whenever you're lost.
- ❌ Installing packages globally when you should install them locally — start with `npm install`, skip `-g` unless you're sure.
- ❌ Ignoring the terminal output — error messages tell you exactly what went wrong.
