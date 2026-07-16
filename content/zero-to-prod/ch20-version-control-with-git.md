---
title: Version Control with Git
subtitle: clone, add, commit, push, and GitHub Flow
description: "Never lose your work again. Master the Git workflow that every developer uses daily: cloning repositories, staging changes, committing with good messages, pushing to GitHub, and collaborating with pull requests."
estimatedTime: "2-3 hours"
difficulty: Beginner
prerequisites:
  - Chapter 4 completed
  - Git installed
learningObjectives:
  - Explain what version control is using the time machine analogy
  - "Run the core Git workflow: clone, add, commit, push, pull"
  - Create and switch between branches
  - Open and merge pull requests using GitHub Flow
  - Resolve merge conflicts when they arise
keyConcepts:
  - Version Control Concepts
  - Git Core Workflow (add, commit, push, pull)
  - Branching & Merging
  - GitHub Flow Strategy
  - Pull Requests & Code Review
  - Merge Conflict Resolution
---

# Chapter 20: Version Control with Git

## 20.1 The Time Machine Analogy

Imagine you're writing a novel. Every hour, you save a new version. On Tuesday you wrote Chapter 5, but on Wednesday you decide Chapter 5 was better on Tuesday's draft. You can't go back — you overwrote the file.

**Version control** is a time machine for your code. It records every save point (commit), lets you travel back to any point in time, and even lets you explore alternate timelines (branches) where you experiment without affecting the main story.

**Git** is the most popular version control system. It powers GitHub, GitLab, and Bitbucket. Every professional developer uses Git daily.

**Why Git matters:**

1. **History** — Every change is recorded with who made it, when, and why.
2. **Experimentation** — Branches let you try things without breaking the main codebase.
3. **Collaboration** — Multiple developers work on the same codebase simultaneously.
4. **Backup** — Your code lives on GitHub (and your local machine).
5. **Accountability** — Every commit is attributed to an author forever.

## 20.2 The Core Git Workflow

Git has a three-step workflow that you'll repeat hundreds of times a day:

```
Working Directory → Staging Area → Local Repository → Remote Repository
    (edit)           (git add)       (git commit)       (git push)
```

### 20.2.1 Clone

Start by getting a copy of an existing repository:

```bash
git clone https://github.com/your-username/your-project.git
cd your-project
```

This downloads the entire project **and its full history** to your machine.

### 20.2.2 Status

Check what's changed at any time:

```bash
git status
```

This shows:
- **Untracked files** — New files Git doesn't know about yet
- **Modified files** — Files you've edited since the last commit
- **Staged files** — Files ready to be committed

### 20.2.3 Add

Stage changes you want to include in the next commit:

```bash
# Stage a specific file
git add src/index.ts

# Stage all changes in the current directory
git add .

# Stage all changes in the entire repo
git add -A

# Stage parts of a file (interactive)
git add -p
```

The staging area lets you build a **coherent commit** — you might have fixed five bugs but only stage the changes for bug #1.

### 20.2.4 Commit

Save a snapshot with a descriptive message:

```bash
git commit -m "Fix login redirect bug"

# Write a longer message (opens editor):
git commit
```

**Good commit messages follow this format:**

```
Short summary (50 chars or less)

Optional longer description. Explain what and why, not how.
Fixes #42, #87
```

**Conventional commits** are a popular standard:

```
feat: add user avatar upload
fix: correct email validation regex
docs: update API readme
refactor: extract auth middleware
chore: upgrade dependencies
```

Each commit should be a **single logical change** — don't put "fix login bug + add search feature + format all files" in one commit.

### 20.2.5 Push

Upload your commits to GitHub (or another remote):

```bash
git push origin main
```

- `origin` is the default name for the remote repository
- `main` is the branch you're pushing

### 20.2.6 Pull

Download changes from GitHub that others have pushed:

```bash
git pull origin main
```

This is two commands in one: `git fetch` (download the changes) followed by `git merge` (merge them into your branch).

## 20.3 The Complete Workflow

Here's what a typical session looks like:

```bash
# 1. Get the latest code
git pull origin main

# 2. Create a branch for your feature
git checkout -b feat/add-navbar

# 3. Make changes, then stage them
git add src/components/Navbar.tsx

# 4. Commit
git commit -m "feat: add responsive navbar component"

# 5. Push to GitHub
git push origin feat/add-navbar

# (Later, on a different day:)

# 6. Switch back to main
git checkout main

# 7. Get the latest main
git pull origin main
```

## 20.4 Branching

A **branch** is a movable pointer to a specific commit. Creating a branch lets you diverge from the main line of development.

```bash
# List branches
git branch

# Create a new branch (stays on current branch)
git branch feat/new-feature

# Create and switch to a new branch
git checkout -b feat/new-feature

# Switch to an existing branch
git checkout main

# Or use the newer syntax:
git switch main
git switch -c feat/new-feature
```

**Branch naming conventions:**

| Prefix | Purpose |
|--------|---------|
| `feat/` | New features |
| `fix/` | Bug fixes |
| `docs/` | Documentation |
| `refactor/` | Code restructuring |
| `chore/` | Maintenance, dependencies |
| `test/` | Adding tests |

## 20.5 Merging

When your feature branch is ready, you merge it back into main:

```bash
# Switch to the target branch
git checkout main

# Merge the feature branch
git merge feat/new-feature
```

There are two types of merges:

**Fast-forward merge** — No divergent work on main, Git just moves the pointer forward.

**Three-way merge** — Both main and the feature branch have new commits. Git creates a new "merge commit" that combines both histories.

```bash
# Create a merge commit even when fast-forward is possible
git merge --no-ff feat/new-feature
```

## 20.6 GitHub Flow

GitHub Flow is a simple, branch-based workflow that most teams use:

```
1. main branch is always deployable
2. Create a branch for every feature/fix
3. Open a Pull Request (PR) early for feedback
4. Discuss and review code in the PR
5. Merge the PR into main
6. Deploy immediately after merge
```

### 20.6.1 Opening a Pull Request

After pushing your branch to GitHub:

1. Go to your repository on GitHub
2. Click "Pull Requests" → "New Pull Request"
3. Select your branch (e.g., `feat/add-navbar`) as the compare branch
4. Write a clear title and description
5. Add reviewers, labels, and link related issues
6. Click "Create Pull Request"

**A good PR description includes:**

- What the PR does (one-liner)
- Screenshots or screen recordings for UI changes
- How to test the changes
- Related issues (e.g., "Closes #42")

### 20.6.2 Code Review

Reviewers will leave comments on specific lines. The author can push additional commits to address feedback:

```bash
git add src/components/Navbar.tsx
git commit -m "fix: address review feedback - adjust padding"
git push origin feat/add-navbar
```

The PR automatically updates with the new commits.

### 20.6.3 Merging the PR

Once approved, you have three merge options:

| Option | What it does | When to use |
|--------|-------------|-------------|
| **Create a merge commit** | Adds a merge commit, keeps full history | Default, good for teams |
| **Squash and merge** | Combines all commits into one | Clean history, single logical change |
| **Rebase and merge** | Rewrites commits to be sequential | Linear history, no merge commits |

After merging, delete the branch on GitHub (there's a button for it) and locally:

```bash
git branch -d feat/add-navbar       # Delete local branch
git push origin --delete feat/add-navbar  # Delete remote branch
```

## 20.7 Merge Conflicts

A **merge conflict** happens when two branches modify the same line of the same file differently. Git doesn't know which version to keep.

### 20.7.1 Resolving a Conflict

When you get a conflict:

```bash
git merge feat/other-branch
# Output: Automatic merge failed; fix conflicts and commit the result.
```

Open the conflicted file. Git marks the conflict:

```text
<<<<<<< HEAD
const title = 'Home Page';
=======
const title = 'Welcome';
>>>>>>> feat/other-branch
```

- `<<<<<<< HEAD` is your current branch's version
- `=======` separates the two versions
- `>>>>>>> feat/other-branch` is the incoming branch's version

**Fix it:** Edit the file to keep what you want, removing the conflict markers:

```javascript
const title = 'Home Page';
```

Then stage the resolved file and commit:

```bash
git add src/pages/index.ts
git commit -m "fix: resolve merge conflict in page title"
```

### 20.7.2 Aborting a Merge

If a conflict is too messy, you can abort:

```bash
git merge --abort
```

This returns everything to the state before the merge started.

### 20.7.3 Preventing Conflicts

- **Pull frequently** — `git pull origin main` at the start of every session
- **Small, focused branches** — The less a branch changes, the less likely conflicts are
- **Communicate** — Tell your team when you're working on shared files
- **Rebase instead of merge** (advanced) — `git rebase main` replays your commits on top of the latest main

## 20.8 Viewing History

```bash
# View commit log
git log

# Compact one-line log
git log --oneline

# Graph view with branches
git log --oneline --graph --all

# Show changes in a commit
git show abc123

# Show what changed in a file over time
git log -p -- src/components/Navbar.tsx
```

## 20.9 Undoing Changes

| Action | Command |
|--------|---------|
| Unstage a file | `git restore --staged file.ts` |
| Discard local changes | `git restore file.ts` |
| Undo last commit (keep changes) | `git reset --soft HEAD~1` |
| Undo last commit (discard changes) | `git reset --hard HEAD~1` |
| Revert a pushed commit (safe) | `git revert abc123` |
| Change last commit message | `git commit --amend -m "new message"` |

**Important:** Never use `git reset --hard` on commits that have been pushed to a shared branch. Use `git revert` instead — it creates a new commit that undoes the changes.

## 20.10 Working with Remotes

```bash
# Add a remote
git remote add origin https://github.com/user/repo.git

# View remotes
git remote -v

# Remove a remote
git remote remove origin

# Rename a remote
git remote rename origin upstream

# Fetch changes without merging
git fetch origin

# Fetch and prune deleted branches
git fetch --prune
```

## 20.11 Stashing

When you need to switch branches but aren't ready to commit:

```bash
# Save uncommitted changes
git stash

# Save with a message
git stash push -m "WIP: navbar styling"

# List stashes
git stash list

# Apply the latest stash (keeps it in the stash list)
git stash apply

# Apply and remove the latest stash
git stash pop

# Apply a specific stash
git stash apply stash@{2}

# Drop a stash
git stash drop stash@{0}
```

## 20.12 Gitignore

Not everything should be in version control. Create a `.gitignore` file:

```gitignore
node_modules/
.env
.next/
dist/
*.log
.DS_Store
coverage/
```

Git will ignore all files and directories matching these patterns.

## 20.13 SSH Keys (One-Time Setup)

Instead of typing your password every time, use SSH:

```bash
# Generate an SSH key
ssh-keygen -t ed25519 -C "your.email@example.com"

# Copy the public key (Windows)
type %userprofile%\.ssh\id_ed25519.pub | clip

# Copy the public key (Mac/Linux)
cat ~/.ssh/id_ed25519.pub | pbcopy
```

Add the key at **GitHub Settings → SSH and GPG keys → New SSH key**.

Then clone with the SSH URL:

```bash
git clone git@github.com:user/repo.git
```

---

## Key Takeaways

- Git is a time machine for your code — every commit is a save point you can return to.
- The core workflow is: `git add` → `git commit` → `git push` → `git pull`.
- Branches let you experiment without breaking the main codebase.
- GitHub Flow uses short-lived branches + pull requests + code review.
- Merge conflicts happen when two branches change the same code — resolve them by editing the conflicted files.
- Never `git reset --hard` on shared branches; use `git revert` instead.

## Common Pitfalls

- ❌ Committing large files (binaries, videos) — Git repos bloat forever. Use Git LFS or keep files out.
- ❌ Committing secrets (.env, API keys) — Once pushed, they're in the history forever. Rotate immediately if exposed.
- ❌ Huge commits with unrelated changes — Makes code review impossible and `git bisect` useless.
- ❌ Force pushing to shared branches (`git push --force`) — Destroys others' work. Use `--force-with-lease` if you must.
- ❌ Not pulling before pushing — Results in rejected pushes. Always `git pull` first.
- ❌ Forgetting `.gitignore` — Accidentally commit `node_modules` or build output.
