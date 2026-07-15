---
title: Git
category: AI Tools
difficulty: Beginner
---

## What It Is

Git is a distributed version control system (VCS) that tracks changes to files over time. It enables multiple developers to work on the same codebase simultaneously, maintain a complete history of every change, and collaborate through code review processes. GitHub, GitLab, and Bitbucket are hosting platforms that add a web interface on top of Git repositories.

In this textbook, Git is the backbone of your collaboration workflow. Every project exercise starts with a `git clone`, every feature lives on its own branch, and every change goes through a pull request.

## Why It's Used in This Textbook

| Reason | Detail |
|--------|--------|
| **History tracking** | Every change is recorded with a message, author, and timestamp |
| **Feature branches** | Develop features in isolation without breaking the main codebase |
| **Code review** | Pull requests enable structured review before merging |
| **Collaboration** | Multiple students and TAs work on the same repo simultaneously |
| **AI integration** | Git-aware AI tools can analyze diffs, write commit messages, review PRs |
| **Industry standard** | Git is used at virtually every software company |

## Key Concepts

### Commits & History

A commit is a snapshot of your project at a point in time. Each commit has a unique hash, an author, a timestamp, and a message describing what changed.

```bash
# Stage changes (add to "staging area")
git add src/components/Button.tsx

# Stage all changed files
git add .

# Commit staged changes with a message
git commit -m "fix: correct button hover color to match brand guidelines"

# View commit history (most recent first)
git log --oneline -10

# View what changed in a specific commit
git show abc1234

# View unstaged changes
git diff
```

**Good commit messages follow Conventional Commits:**

| Prefix | Meaning | Example |
|--------|---------|---------|
| `feat:` | New feature | `feat: add search bar component` |
| `fix:` | Bug fix | `fix: handle empty state in user list` |
| `docs:` | Documentation | `docs: update API endpoint references` |
| `refactor:` | Code restructuring | `refactor: extract auth logic into hook` |
| `chore:` | Maintenance | `chore: upgrade Next.js to v15` |

### Branching Strategies (GitHub Flow)

This textbook uses **GitHub Flow** — a simple, branch-based workflow:

```
main (production-ready)
  └── feature/add-search (work in progress)
  └── fix/login-validation (work in progress)
  └── refactor/api-client (work in progress)
```

Basic commands:

```bash
# Create a new branch and switch to it
git checkout -b feature/add-search

# Verify current branch
git branch

# Switch to an existing branch
git checkout main

# Push branch to remote (first time)
git push -u origin feature/add-search

# Later pushes
git push

# Delete local branch (after merge)
git branch -d feature/add-search
```

**Rules of GitHub Flow:**

1. Anything in `main` is always deployable
2. Create a descriptive branch off `main` for each feature/fix
3. Commit changes with clear messages
4. Open a Pull Request early (even if work-in-progress)
5. Request code review from teammates
6. Merge only after review approval and passing CI checks
7. Delete the branch after merging

### Pull Requests & Code Review

A Pull Request (PR) is a proposal to merge changes from one branch into another. PRs are created on GitHub and include:

- A title and description
- A diff of all changed files
- Comments and review feedback
- CI check results

```markdown
## Description
Adds a debounced search bar component that filters items after a 300ms delay.

## Changes
- Created `src/components/SearchBar.tsx`
- Added `useDebounce` custom hook in `src/hooks/useDebounce.ts`
- Updated `src/pages/index.tsx` to use SearchBar

## Testing
- Manual test with 100+ items
- Verified debounce works at 300ms

Closes #42
```

**Code review best practices:**

- Focus on logic, architecture, and edge cases, not formatting (that's what linters are for)
- Leave specific, actionable feedback: "This could throw if `items` is null. Consider adding an early return."
- Approve only when you're confident the code is correct and maintainable
- Use GitHub's "Request Changes" or "Comment" as appropriate

### Merge Conflict Resolution

A merge conflict occurs when two branches modify the same line of the same file differently. Git cannot automatically decide which version to keep.

```bash
# Attempt to merge
git merge feature/add-search

# Git reports a conflict
# Auto-merging src/data.ts
# CONFLICT (content): Merge conflict in src/data.ts

# Open the conflicted file to resolve
# <<<<<<< HEAD (current branch)
# const items = ["a", "b"];
# =======
# const items = ["x", "y", "z"];
# >>>>>>> feature/add-search

# Edit to keep the desired version:
# const items = ["a", "b", "x", "y", "z"];

# Mark conflict as resolved
git add src/data.ts

# Complete the merge
git commit -m "merge: resolve conflict in src/data.ts"
```

**Tools for resolving conflicts:**

- VS Code shows a three-panel merge editor (Incoming, Current, Result)
- `git mergetool` launches your configured merge tool
- Always test after resolving conflicts — merge bugs are common

### Git Hooks

Git hooks are scripts that run automatically at certain points in the Git workflow. They enforce policies and catch issues before they reach the repository.

Hooks live in `.git/hooks/` but are not tracked by Git. Use a tool like **Husky** to manage hooks for your team.

```bash
# Install Husky (npm package)
npm install --save-dev husky

# Example pre-commit hook: lint staged files
# .husky/pre-commit
npx lint-staged
```

**Common hooks:**

| Hook | Trigger | Use Case |
|------|---------|----------|
| `pre-commit` | Before each commit | Run linters, formatters, type checks |
| `commit-msg` | After commit message is entered | Validate Conventional Commits format |
| `pre-push` | Before pushing to remote | Run full test suite |
| `post-merge` | After merge | Install new dependencies if package.json changed |

### .gitignore

The `.gitignore` file tells Git which files and directories to ignore (never track). Place it in the root of your repository.

```gitignore
# Dependencies
node_modules/
.pnp/
.pnp.js

# Environment variables
.env
.env.local
.env.*.local

# Build output
.next/
dist/
build/
out/

# IDE settings
.vscode/settings.json
.idea/

# OS files
.DS_Store
Thumbs.db

# Debug logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Coverage reports
coverage/
```

## Basic Usage Example

### Full Feature Branch Workflow

```bash
# 1. Start from main
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feature/add-user-authentication

# 3. Make changes and commit
echo "export const login = () => {}" > src/auth.ts
git add src/auth.ts
git commit -m "feat: add login function stub"

echo "export const logout = () => {}" >> src/auth.ts
git add src/auth.ts
git commit -m "feat: add logout function"

# 4. Push branch and create PR
git push -u origin feature/add-user-authentication
# Then open https://github.com/your-org/your-repo/pulls
# Click "New Pull Request" → select your branch

# 5. After PR is approved and merged, clean up
git checkout main
git pull origin main
git branch -d feature/add-user-authentication
```

## Related Tools

- **VS Code** — Source Control panel provides a GUI for Git operations
- **GitHub** — Hosting platform for remote repositories, PRs, and CI/CD
- **GitHub Copilot** — Can write commit messages and suggest code changes in PRs
- **Kilo Code** — AI assistant that can explain Git commands and resolve merge conflicts
- **Husky** — Tool for managing Git hooks across a team
- **GitHub Actions** — CI/CD pipelines triggered by Git events (push, PR, merge)
