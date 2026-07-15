---
title: Planning Your First Real Project
subtitle: From Idea to Architecture Decision Records
description: Learn to pick the right first project, write user stories, define MVP scope, and make your first architectural decisions like a pro.
estimatedTime: "1-2 hours"
difficulty: Beginner
prerequisites:
  - Chapters 1-2 completed
  - A project idea
learningObjectives:
  - Apply criteria to select a learning project with portfolio value
  - Write user stories in "As a / I want / So that" format
  - Define acceptance criteria using Given/When/Then
  - Scope an MVP using the MoSCoW method
  - Write an Architecture Decision Record (ADR)
keyConcepts:
  - User Stories & Acceptance Criteria
  - MVP vs Full Product
  - MoSCoW Prioritization
  - Architecture Decision Records
  - Project Brief Template
---

# Chapter 5: Planning Your First Real Project

## From Idea to Architecture Decision Records

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Apply criteria to select a learning project with portfolio value
- ✅ Write user stories in "As a / I want / So that" format
- ✅ Define acceptance criteria using Given/When/Then
- ✅ Scope an MVP using the MoSCoW method
- ✅ Write an Architecture Decision Record (ADR)

---

## 3.1 Project Selection Criteria

### The Portfolio-Worthy Project Checklist

| Criterion | What to Look For |
|-----------|------------------|
| **Clear Value** | Solves a real problem you or others have |
| **Portfolio-Ready** | Demonstrates multiple skills when shown to employers |
| **Not Too Big** | Can be built in 4-6 weeks part-time |
| **Not Too Small** | Has enough complexity to learn from |
| **Interesting to You** | You'll stay motivated through hard parts |
| **Differentiable** | Not just another todo app clone |

### Recommended Project Types for Beginners

| Project | Why It Works | What It Teaches |
|---------|--------------|-----------------|
| Task management app | Real-world utility, many features to add | CRUD, auth, real-time |
| Recipe sharing platform | Visual content, social features | File uploads, search, feeds |
| Personal finance tracker | Data-heavy, useful personally | Charts, imports, reports |
| Community forum | Complex interactions, needs moderation | Threads, auth, moderation |
| Event booking system | Time-based, payment integration | Scheduling, payments, emails |

---

## 3.2 Writing User Stories

### The Template

```
As a [role/user type],
I want [feature/action],
So that [benefit/value].
```

### Examples

**Good:**
> As a freelancer, I want to track time per project, so that I can invoice accurately.

> As a student, I want to share notes with classmates, so that we can study together.

> As a small business owner, I want to see monthly revenue, so that I can plan for growth.

**Bad (fix these):**
> As a user, I want the app to be good. ❌ Too vague
> Fix: As a new user, I want an onboarding tour, so that I understand core features quickly.

> As a user, I want a dashboard. ❌ What does it show?
> Fix: As a team member, I want a dashboard showing my assigned tasks, so that I know what to work on next.

---

## 3.3 Acceptance Criteria

### Given/When/Then Format

**Given** [context/precondition]
**When** [action/event]
**Then** [expected outcome]

### Example: User Registration

**Given** I am on the signup page
**And** I have entered a valid email, password, and name
**When** I click "Create Account"
**Then** I should be redirected to the onboarding flow
**And** I should receive a welcome email
**And** my account should be created in the database

### Your Turn

Write acceptance criteria for:
1. Logging into your app
2. Creating a new project/task/resource
3. Updating an existing item
4. Deleting an item
5. Searching/filtering items

---

## 3.4 Defining MVP Scope

### The MoSCoW Method

| Category | Meaning | Example Features |
|----------|---------|------------------|
| **M** - Must Have | Non-negotiable for launch | User auth, CRUD for tasks, basic search |
| **S** - Should Have | Important but can wait 1-2 weeks | Notifications, file uploads, export |
| **C** - Could Have | Nice to have, lower priority | Dark mode, keyboard shortcuts, mobile app |
| **W** - Won't Have | Explicitly out of scope for v1 | Real-time collaboration, AI features, billing |

### MVP Definition Template

```markdown
## MVP Scope: [Project Name]

### Must Have (Week 1-2)
- [ ] User registration and login
- [ ] Create/read/update/delete core resource
- [ ] Basic list view with pagination
- [ ] Responsive design (mobile + desktop)

### Should Have (Week 3-4)
- [ ] Search and filter
- [ ] Email notifications
- [ ] User profile page
- [ ] Error handling and validation

### Could Have (Post-launch)
- [ ] Dark mode
- [ ] File attachments
- [ ] Advanced analytics
- [ ] API for integrations

### Won't Have
- [ ] Real-time collaboration
- [ ] Payment processing
- [ ] Mobile native app
- [ ] Admin dashboard (v2)
```

---

## 3.5 Your First Architecture Decision Record (ADR)

### What Is an ADR?

An ADR documents **why** you made a specific architectural choice. It helps future you (and teammates) understand the reasoning.

### ADR Template

```markdown
# ADR-[NUMBER]: [TITLE]

## Status
Proposed | Accepted | Deprecated | Superseded

## Context
What is the issue we're solving? What constraints exist?

## Decision
What did we decide? Be specific.

## Consequences
What are the tradeoffs? What becomes easier/harder?

## Alternatives Considered
What else did we consider and why did we reject it?
```

### Example: Choosing a Database

```markdown
# ADR-001: Use PostgreSQL as Primary Database

## Status
Accepted

## Context
We need to store user data, tasks, and relationships between them.
Team has no strong preference. Need ACID compliance for financial features later.

## Decision
Use PostgreSQL with Prisma ORM.

## Consequences
✅ Strong ACID guarantees for future billing features
✅ Excellent JSON support for flexible schemas
✅ Large ecosystem and community
✅ Free managed options available
❌ Slightly more complex than SQLite for local dev
❌ Requires connection pooling for high traffic

## Alternatives Considered
- MongoDB: Rejected because we need relational data (users, tasks, projects)
- MySQL: Rejected because PostgreSQL has better JSON/JSONB support
- SQLite: Rejected because we need concurrent writes in production
```

---

## 3.6 Prompt Library Additions

### Prompt 3.1: Project Ideation
```
Act as a Product Manager and Principal Engineer.
My interests: [LIST YOUR INTERESTS]
My constraints: [TIME, BUDGET, LEARNING GOALS]
Suggest 3 portfolio-worthy project ideas that teach:
- Full-stack development
- Database design
- Authentication/authorization
- Testing
For each project, provide:
1. One-sentence pitch
2. 5 user stories
3. MVP feature list (MoSCoW)
4. Suggested tech stack with justification
5. Estimated timeline
```

### Prompt 3.2: User Story Generator
```
Act as a Product Manager. Generate user stories for: [FEATURE NAME].
Context: [BRIEF PROJECT DESCRIPTION]
User roles: [LIST ROLES]
Output format:
1. Epic title
2. User stories (As a / I want / So that)
3. Acceptance criteria for each story (Given/When/Then)
4. Story points estimate (Fibonacci: 1, 2, 3, 5, 8, 13)
```

### Prompt 3.3: ADR Generator
```
Act as a Principal Software Architect. Write an ADR for: [DECISION].
Context: [PROJECT BACKGROUND, CONSTRAINTS, STAKEHOLDERS]
Options considered: [LIST 2-3 OPTIONS]
Output:
1. ADR in standard template format
2. Decision matrix comparing options (criterion, weight, score)
3. Risk assessment for chosen option
4. Rollback plan if this decision fails
```

---

## 🎯 Chapter 4 Exercises

### Exercise 1: Project Selection (20 min)
Choose your portfolio project:
1. Pick from the recommended list OR propose your own
2. Write a one-paragraph description
3. List 5 reasons it's a good learning project
4. List 3 potential challenges

### Exercise 2: User Stories (15 min)
Write 8-10 user stories for your chosen project:
- 3 Must-have stories
- 3 Should-have stories
- 2 Could-have stories

### Exercise 3: MVP Definition (15 min)
Using the MoSCoW template above, define your MVP scope.

### Exercise 4: Write Your First ADR (20 min)
Choose ONE of these decisions and write an ADR:
- Database: PostgreSQL vs MongoDB vs SQLite
- Auth: NextAuth vs Clerk vs Custom JWT
- Frontend: Next.js vs Remix vs Vite+React
- Deployment: Vercel vs Railway vs AWS

### Exercise 5: Prompt Refinement (10 min)
Use Prompt 3.1 to generate project ideas. Which one would you build? Why?

---

## ✅ Chapter 4 Completion Checklist

- [ ] Selected a portfolio-worthy project
- [ ] Written 8-10 user stories with acceptance criteria
- [ ] Defined MVP scope using MoSCoW
- [ ] Written at least 1 ADR
- [ ] Added new prompts to your Prompt Library
- [ ] Ready to start building (Chapter 5)

---

## 🔗 Next Chapter

**Chapter 5: Frontend Fundamentals with AI** — Generate a complete React/Next.js frontend with TypeScript, Tailwind CSS, and shadcn/ui.