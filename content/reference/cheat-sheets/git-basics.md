---
title: Git Basics
---

## Setup

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

## Daily Workflow

```bash
git status          # Check what's changed
git add <file>      # Stage a file
git add .           # Stage everything
git commit -m "msg" # Commit staged changes
git push            # Push to remote
git pull            # Pull latest from remote
```

## Branching

```bash
git branch                # List branches
git checkout -b <name>    # Create & switch
git switch <name>         # Switch branch
git merge <name>          # Merge into current
git branch -d <name>      # Delete merged branch
```

## Undoing

```bash
git restore <file>           # Discard unstaged
git restore --staged <file>  # Unstage
git reset --soft HEAD~1      # Undo commit, keep staged
git reset --hard HEAD~1      # Discard commit
git revert <commit>          # Safe undo via new commit
```

## Remote

```bash
git remote -v                     # List remotes
git remote add origin <url>       # Add remote
git push -u origin <branch>       # Push + set upstream
git fetch                         # Fetch without merge
```

## Inspection

```bash
git log --oneline --graph   # Pretty history
git diff                    # Unstaged changes
git diff --staged           # Staged changes
git blame <file>            # Who changed what
```
