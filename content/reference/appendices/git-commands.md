---
number: C
title: Git Command Reference
---

## Setup & Configuration

| Command | Description |
|---------|-------------|
| `git config --global user.name "Name"` | Set your commit name |
| `git config --global user.email "email"` | Set your commit email |
| `git config --global init.defaultBranch main` | Default branch name |
| `git config --global alias.<name> <cmd>` | Create a shortcut alias |

## Repository Setup

| Command | Description |
|---------|-------------|
| `git init` | Initialize a new repository |
| `git clone <url>` | Clone an existing repository |
| `git remote add origin <url>` | Add remote repository |
| `git remote -v` | List remote repositories |

## Daily Workflow

| Command | Description |
|---------|-------------|
| `git status` | Show working tree status |
| `git add <file>` | Stage a file |
| `git add .` | Stage all changes |
| `git commit -m "message"` | Commit staged changes |
| `git commit -am "message"` | Stage and commit tracked files |
| `git push` | Push commits to remote |
| `git pull` | Fetch and merge from remote |
| `git fetch` | Fetch from remote without merging |

## Branching

| Command | Description |
|---------|-------------|
| `git branch` | List local branches |
| `git branch <name>` | Create a new branch |
| `git checkout <branch>` | Switch to a branch |
| `git checkout -b <name>` | Create and switch to new branch |
| `git merge <branch>` | Merge a branch into current |
| `git branch -d <name>` | Delete a branch (merged) |
| `git branch -D <name>` | Force delete a branch |
| `git push -u origin <branch>` | Push and set upstream |

## Undoing Changes

| Command | Description |
|---------|-------------|
| `git restore <file>` | Discard unstaged changes |
| `git restore --staged <file>` | Unstage a file |
| `git reset --soft HEAD~1` | Undo last commit, keep changes staged |
| `git reset --mixed HEAD~1` | Undo last commit, unstage changes |
| `git reset --hard HEAD~1` | Discard last commit entirely |
| `git revert <commit>` | Create a new commit that undoes a previous one |

## Inspection & History

| Command | Description |
|---------|-------------|
| `git log` | Show commit history |
| `git log --oneline` | Compact commit history |
| `git log --graph` | Show branch topology |
| `git diff` | Show unstaged changes |
| `git diff --staged` | Show staged changes |
| `git show <commit>` | Show details of a specific commit |
| `git blame <file>` | Show who changed each line |

## Stashing

| Command | Description |
|---------|-------------|
| `git stash` | Save WIP changes temporarily |
| `git stash pop` | Reapply and remove the latest stash |
| `git stash list` | List all stashes |
| `git stash apply stash@{n}` | Reapply a specific stash |
| `git stash drop stash@{n}` | Delete a specific stash |

## Rebasing & Cherry-Picking

| Command | Description |
|---------|-------------|
| `git rebase <branch>` | Replay commits on top of another branch |
| `git rebase -i HEAD~n` | Interactive rebase (squash, reorder) |
| `git cherry-pick <commit>` | Apply a specific commit to current branch |
