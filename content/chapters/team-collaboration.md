---
title: Team Collaboration & Git Workflows
subtitle: PRs, Code Review, Git Flows, and Agile Practices
description: Learn to work effectively in a development team. Master Git collaboration workflows, write reviewable pull requests, conduct constructive code reviews, resolve merge conflicts, practice agile methodologies, and communicate effectively with stakeholders.
estimatedTime: "2-3 hours"
difficulty: Beginner
prerequisites:
  - Chapters 1-3 completed
  - Basic Git knowledge (init, add, commit, push)
learningObjectives:
  - Choose and implement the right Git workflow (GitHub Flow, Trunk-based, Git Flow)
  - Write small, reviewable pull requests with good descriptions
  - Conduct constructive code reviews as both author and reviewer
  - Resolve merge conflicts confidently
  - Participate in agile ceremonies (standup, retro, planning)
  - Document decisions and communicate in distributed teams
keyConcepts:
  - Git Workflows (GitHub Flow, Trunk-based, Git Flow)
  - Pull Request Best Practices
  - Code Review Culture
  - Merge Conflict Resolution
  - Agile & Scrum Ceremonies
  - Pair & Mob Programming with AI
  - Team Documentation & ADRs
  - Remote Team Communication
---

# Chapter 20: Team Collaboration & Git Workflows

## PRs, Code Review, Git Flows, and Agile Practices

---

### Learning Objectives

By the end of this chapter, you will be able to:
- Choose and implement the right Git workflow (GitHub Flow, Trunk-based, Git Flow)
- Write small, reviewable pull requests with good descriptions
- Conduct constructive code reviews as both author and reviewer
- Resolve merge conflicts confidently
- Participate in agile ceremonies (standup, retro, planning)
- Document decisions and communicate in distributed teams

---

### Time Estimate: 2-3 hours

### Prerequisites
- Chapters 1-3 completed
- Basic Git knowledge (init, add, commit, push)
- A GitHub account and repository

---

## 17.1 Git Collaboration Workflows

Different teams use different Git workflows. Choose the one that matches your team size, release cadence, and risk tolerance.

### GitHub Flow (Simplest)

```
main ──●────●────●────●────●──
         \        /
          ●──────●
        feature/  PR
```

**Rules:**
- `main` is always deployable
- Create a branch for every feature/fix
- Open a PR, get review, merge to `main`
- Deploy immediately after merge

**Best for:** Small teams, continuous deployment, simple projects

```bash
git checkout -b feat/add-user-avatar
# ... make changes, commit ...
git push -u origin feat/add-user-avatar
# Open PR on GitHub, get review, merge
git checkout main
git pull
```

### Trunk-Based Development (Fastest)

```
main ──●───●───●───●───●───●──
         \  /
        short-lived branch (hours, not days)
```

**Rules:**
- Very short-lived branches (a few hours max)
- Small commits, frequent merges to main
- Feature flags hide incomplete work
- No long-running feature branches

**Best for:** CI/CD, large teams, high deployment frequency

### Git Flow (Most Structured)

```
main ──●────────────────────●── (releases)
         \                /
develop ──●──●──●──●──●──●──
            \        /
         feature/  feature/

release/v1.1 ──●──●── (bug fixes only)
```

**Rules:**
- `main` tracks release history
- `develop` is the integration branch
- `feature/*` branches off `develop`
- `release/*` branches off `develop` for release prep
- `hotfix/*` branches off `main` for urgent fixes

**Best for:** Scheduled releases, multiple versions in production, larger teams

### Comparison

| Aspect | GitHub Flow | Trunk-Based | Git Flow |
|--------|-------------|-------------|----------|
| Complexity | Low | Low | High |
| Branch lifetime | Days | Hours | Weeks |
| Deployment | Every merge | Every merge | Scheduled |
| Release branches | No | No | Yes |
| Hotfix support | Via PR | Via PR | Dedicated branches |
| Good for | Startups, SaaS | DevOps, CI/CD | Enterprise, releases |

### Prompting Your AI Agent

```
I'm starting a new project with [team size] developers. We plan to deploy
[frequency: multiple times daily / weekly / monthly].

Recommend a Git workflow from these options:
- GitHub Flow
- Trunk-Based Development
- Git Flow

Explain why your recommendation fits, and generate:
1. Branch naming conventions
2. A .gitignore file
3. A short CONTRIBUTING.md with the workflow rules
```

---

## 17.2 Pull Request Best Practices

A well-crafted PR is a joy to review. A poorly-crafted one wastes everyone's time.

### The Ideal PR

| Attribute | Why |
|-----------|-----|
| Small (under 300 lines) | Faster review, fewer bugs missed |
| Single concern | One feature or fix, not both |
| Descriptive title | Tells the reader what and why |
| Linked to issue | Provides context and traceability |
| Has passing tests | Reviewer can trust it won't break things |
| Self-review first | Author catches obvious issues before reviewer |

### PR Title Format

```
feat(api): add user avatar upload endpoint
fix(web): handle empty state in search results
refactor(db): extract query builder into shared utility
docs(readme): update installation steps
```

### PR Description Template

```markdown
## Description
[Brief description of what this PR does and why]

## Related Issues
Closes #42

## Type of Change
- [x] New feature
- [ ] Bug fix
- [ ] Refactor
- [ ] Documentation

## Testing
- [x] Unit tests added
- [x] Integration tests pass
- [x] Manual testing done

## Screenshots
[If UI change, include before/after screenshots]

## Checklist
- [x] Code follows project style
- [x] Self-review completed
- [x] No new warnings
- [x] Documentation updated if needed
```

### Keeping PRs Small

```
Instead of one giant PR:
  3000 lines — "Add user profile feature"

Break into:
  PR 1: 150 lines — "Add user profile database schema and migration"
  PR 2: 200 lines — "Add GET /api/profile endpoint"
  PR 3: 300 lines — "Add profile page UI with avatar upload"
  PR 4: 100 lines — "Add profile edit form and validation"
```

### Prompting Your AI Agent

```
Create a pull request template for my GitHub repository. Include sections for:

1. Description and motivation
2. Related issues (with Closes #N format)
3. Type of change checklist
4. Testing checklist
5. Screenshots (for UI changes)
6. Self-review checklist

Generate the file at .github/PULL_REQUEST_TEMPLATE.md
```

---

## 17.3 Code Review Culture

Code review is not about catching mistakes — it's about **shared ownership** and **knowledge transfer**.

### As the Author

Before requesting review:

- [ ] **Self-review**: Read your diff as if you're seeing it for the first time
- [ ] **Run tests**: `npm run test && npm run lint`
- [ ] **Add comments**: Explain non-obvious decisions inline
- [ ] **Check the diff**: Did you include debug code? Accidentally committed secrets?

### As the Reviewer

Focus on:

| Category | What to Check |
|----------|---------------|
| Correctness | Does the code do what it says? Are edge cases handled? |
| Security | Are inputs sanitized? Is auth checked? Any secrets exposed? |
| Performance | Any N+1 queries? Unnecessary re-renders? Memory leaks? |
| Maintainability | Is the code readable? Well-named? Properly abstracted? |
| Testing | Are there tests for the new code? Do they cover edge cases? |

### How to Write Review Comments

```
Instead of:
  "This is wrong."

Write:
  "`parseUser` validates the email, but what happens if email is
   undefined? The optional chaining on line 45 would silently skip
   validation. Consider adding a check at the top of the function."

Instead of:
  "Use a for loop instead."

Write:
  "Could we use a for loop here instead of forEach? It would let us
   `break` early once we find the matching user, which would be O(n)
   in the worst case instead of always O(n)."
```

### The Feedback Sandwich

1. **Positive**: "The error handling here is clean and well-thought-out."
2. **Constructive**: "One concern: the database query doesn't use an index on `status`. Let's add that."
3. **Encouraging**: "Nice work overall — this is almost there!"

### Responding to Review Comments

```
Good response:
  "Good catch. Fixed in [commit hash]."

Better response:
  "Good catch. I added a null check and a test for the edge case.
   Updated in [commit hash]."

Not helpful:
  "Done."
```

### Prompting Your AI Agent

```
I'm reviewing a PR and need help. Here's the code:

[paste code diff]

My concerns:
- [list specific concerns]

What should I check more carefully? Are there patterns I might be missing?
Focus on: security, edge cases, and performance.
```

---

## 17.4 Merge Conflicts

Conflicts are inevitable. Resolving them is a fundamental skill, not a sign of failure.

### Why Conflicts Happen

```
Main branch:     ...──getUser(id)──...
                      │
Branch A:             └──getUser(id, includePosts)──...
                      │
Branch B:             └──getUser(id, options)──...
                                    ▲
                            Conflict! Both changed the same function.
```

### Resolving via Command Line

```bash
# 1. Pull latest main
git checkout main
git pull

# 2. Merge main into your branch
git checkout feat/my-feature
git merge main

# 3. Git reports conflict. Open the conflicted file.
#    Look for:
#    <<<<<<< HEAD
#    your code
#    =======
#    their code
#    >>>>>>> main

# 4. Manually edit to keep the right code (or both), remove markers.

# 5. Mark as resolved and commit
git add .
git merge --continue
```

### Resolving via VS Code

VS Code shows a three-way merge editor:
1. **Incoming** (main) — shown on the right
2. **Current** (your branch) — shown on the left
3. **Result** — editable center pane
4. Use the buttons: "Accept Current", "Accept Incoming", "Accept Both", or manually edit

### Reducing Conflicts

| Practice | How It Helps |
|----------|-------------|
| Small, frequent merges | Less divergence between branches |
| Communicate with team | "I'm refactoring the auth module — heads up!" |
| Modular code | Different files = fewer overlapping changes |
| Short-lived branches | Less time for drift from main |
| Pull main daily | Catch conflicts early and often |

### Prompting Your AI Agent

```
I have a merge conflict and need help resolving it. Here's the conflict block:

<<<<<<< HEAD
[paste your code]
=======
[paste incoming code]
>>>>>>> main

Context: This is the [function/file description].
My change was: [what you were implementing]
Main's change was: [what the other change was about]

What's the correct resolution that preserves both changes?
Explain why.
```

---

## 17.5 Agile & Scrum Ceremonies

Agile methodologies provide a rhythm for teams to plan, build, and reflect.

### The Agile Manifesto (Values)

- Individuals and interactions over processes and tools
- Working software over comprehensive documentation
- Customer collaboration over contract negotiation
- Responding to change over following a plan

### Scrum Ceremonies

| Ceremony | Frequency | Duration | Purpose |
|----------|-----------|----------|---------|
| Daily Standup | Daily | 15 min | What did I do yesterday? What today? Any blockers? |
| Sprint Planning | Every 1-2 weeks | 2-4 hours | What will we build this sprint? |
| Sprint Review | End of sprint | 1 hour | Demo completed work to stakeholders |
| Retrospective | End of sprint | 1 hour | What went well? What can improve? What to try? |

### Standup Format (Don't Overthink It)

> "Yesterday I finished the user profile API. Today I'm starting the profile page UI. No blockers."

If you have a blocker, flag it immediately so someone can help or unblock.

### Sprint Planning Tips

1. **Capacity**: How many story points can the team complete?
2. **Priority**: Product owner presents the highest-priority items
3. **Estimation**: Team estimates effort (story points or t-shirt sizes)
4. **Commitment**: Team commits to a realistic scope

### Retrospective Format

A good retro has five parts:

1. **Set the stage**: What are we trying to achieve?
2. **Gather data**: What happened during the sprint?
3. **Generate insights**: Why did things happen?
4. **Decide what to do**: One or two concrete action items
5. **Close**: What went well about the retro itself?

### Prompting Your AI Agent

```
I'm starting agile ceremonies with my team. Generate:

1. A standup bot prompt that asks the three standup questions
2. A sprint planning agenda (1-hour format for a small team)
3. A retro board template with columns: "Went Well", "To Improve", "Action Items"
4. Example action items from a retro (5 examples)

Team size: [number]
Sprint length: [1 or 2 weeks]
```

---

## 17.6 Pair & Mob Programming

Programming with others reduces bugs and spreads knowledge.

### Pair Programming Styles

| Style | How It Works | Best For |
|-------|-------------|----------|
| Driver-Navigator | One types, one thinks aloud | Complex problems, onboarding |
| Ping-Pong | A writes test, B makes it pass, A refactors | TDD workflow |
| Strong-Style Navigator | Navigator speaks, driver types | Knowledge transfer |

### Pair Programming with AI

Your AI agents can participate in pairing too:

**As the Driver:** Have the AI agent write code while you review every line.

**As the Navigator:** You write code, and the AI agent reviews and suggests improvements.

**As the Third Pair:** Two humans pair, with an AI agent as a reviewer and documentation writer.

### Mob Programming

The entire team works on one task at one computer. One person types (driver), everyone else navigates. Rotate the driver every 10-15 minutes.

**Best for:**
- Complex bugs that stump the team
- Design decisions affecting everyone
- Onboarding new team members
- Establishing shared coding conventions

### Prompting Your AI Agent

```
I'm pair programming with a colleague on [task]. Act as the navigator.

I'm about to implement [describe the function or feature].
I'm the driver. Guide me:
1. What should I write next?
2. What edge cases should I handle?
3. Is there a simpler approach?

Feel free to stop me if you see a potential bug or simplification.
```

---

## 17.7 Documentation & ADRs

Code tells you *what* happened. Documentation tells you *why*.

### Architecture Decision Records (ADRs)

ADRs document important decisions and their context.

```markdown
# ADR-001: Use PostgreSQL over MongoDB

## Status
Accepted

## Context
We need to choose a primary database for our e-commerce platform.
Key requirements: strong consistency, complex reporting queries,
and strict data integrity for financial transactions.

## Decision
We will use PostgreSQL as our primary database.

## Consequences
- Pros: ACID compliance, advanced indexing, mature ORM ecosystem
- Cons: Schema changes require migrations, less flexible for nested data
- We will need to handle schema changes carefully (see ADR-004)
```

### When to Write an ADR

- Choosing a framework or library
- Database or infrastructure decisions
- API design decisions (REST vs GraphQL)
- Security and compliance approaches
- Significant refactoring decisions

### Team Documentation Checklist

| Document | Purpose | Maintained By |
|----------|---------|---------------|
| README.md | Project overview, setup, usage | Team |
| CONTRIBUTING.md | How to contribute, code style, PR process | Team |
| ADR directory | Architecture decisions | Decision maker |
| Runbooks | Operational procedures | Ops/Dev |
| Onboarding guide | New developer setup | Senior devs |

### Prompting Your AI Agent

```
I made a decision to [describe decision] for [reason].
Generate an ADR in standard format with:

1. Title and number
2. Status (Accepted / Proposed / Deprecated)
3. Context — why this decision was needed
4. Decision — what we decided
5. Consequences — pros, cons, and trade-offs
6. Any alternatives considered and why they were rejected
```

---

## 17.8 Remote Team Communication

Distributed teams face unique collaboration challenges. Overcome them with intentional communication.

### Asynchronous First

| Synchronous | Asynchronous |
|-------------|--------------|
| Standups | Status updates in Slack/Teams |
| Sprint planning | Documented in shared doc |
| Brainstorming | Loom video + comments |
| Urgent bugs | Dedicated Slack channel |

**Rule of thumb:** Default to async. Only sync when you need real-time back-and-forth.

### Writing Effective Messages

```
Bad:
  "Hey, do you have a minute?"

Good:
  "Hey! I'm stuck on the database migration for profiles.
   When I run `prisma migrate dev`, I get error X.
   Has anyone seen this before? Screenshot attached."

Why good: Context upfront. The reader can help immediately
without a back-and-forth.
```

### Documentation Culture

Write down:
- Decisions and the reasoning behind them
- How to set up the project locally
- How to deploy
- How to debug common issues
- API contracts before implementation

If three people have asked the same question, write it down.

### Prompting Your AI Agent

```
I need to communicate a technical decision to my distributed team.

Decision: [describe]
Reason: [why]
Impact: [what changes for each team member]

Generate:
1. A Slack message (max 200 words) announcing the decision
2. An ADR document with full context
3. A short Loom video script (1-2 minutes) explaining the decision

Tailor for an async-first, remote team.
```

---

## 17.9 Chapter Verification

Run these checks to verify you've completed the chapter:

```bash
# Check 1: Project has CONTRIBUTING.md
test -f CONTRIBUTING.md && echo "Contributing guide exists"

# Check 2: PR template exists
test -f .github/PULL_REQUEST_TEMPLATE.md && echo "PR template exists"

# Check 3: ADR directory exists
test -d docs/adr && echo "ADR directory exists" || echo "Create docs/adr/"

# Check 4: You can resolve a merge conflict
# Simulate one:
git checkout -b test-conflict
echo "conflict test" > test.txt && git add . && git commit -m "test"
git checkout main
echo "main change" > test.txt && git add . && git commit -m "main change"
git merge test-conflict 2>/dev/null || echo "Conflict created successfully"
git merge --abort 2>/dev/null
git branch -D test-conflict 2>/dev/null
git reset --hard HEAD~1 2>/dev/null
```

---

## Summary

You've learned how to collaborate effectively in a development team:

- **Git workflows**: GitHub Flow for simplicity, Trunk-Based for speed, Git Flow for structure
- **Pull requests**: Keep them small, write descriptive titles, use templates
- **Code review**: Review for correctness, security, performance, and maintainability — be constructive, not critical
- **Merge conflicts**: They're normal. Resolve systematically, reduce by merging main frequently
- **Agile ceremonies**: Standups sync the team, retros drive improvement, planning sets direction
- **Pair/mob programming**: Share knowledge, catch bugs early, build consensus
- **Documentation**: Write down decisions (ADRs), setup steps, and runbooks
- **Remote communication**: Default to async, provide context upfront, document everything
