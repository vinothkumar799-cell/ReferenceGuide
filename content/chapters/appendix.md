---
title: "Reference Appendix"
subtitle: "Cheat sheets, error reference, prompt library, and ADR templates"
description: "Quick-reference guides for commands, common errors, AI prompts, and architecture decision records."
estimatedTime: "Ongoing reference"
difficulty: All
prerequisites:
  - Familiarity with basic terminal usage
learningObjectives:
  - Look up common commands quickly
  - Diagnose and fix frequent errors
  - Use AI prompt templates for development tasks
  - Document architectural decisions with ADR templates
keyConcepts:
  - Command reference
  - Error diagnosis
  - Prompt engineering
  - Architecture Decision Records
---

# Appendix: Reference

## A.1 Command Cheat Sheets

### Docker

| Command | Description | Example |
|---------|-------------|---------|
| `docker ps` | List running containers | `docker ps -a` (all) |
| `docker images` | List images | `docker images --filter "dangling=true"` |
| `docker build` | Build an image | `docker build -t myapp:1.0 .` |
| `docker run` | Run a container | `docker run -d -p 3000:3000 --name web myapp` |
| `docker exec` | Execute in running container | `docker exec -it web sh` |
| `docker logs` | View container logs | `docker logs -f web` |
| `docker compose up` | Start services | `docker compose up -d` |
| `docker compose down` | Stop services | `docker compose down -v` |
| `docker system prune` | Clean unused resources | `docker system prune -a --volumes` |
| `docker cp` | Copy files from/to container | `docker cp web:/app/logs ./logs` |
| `docker stats` | Live resource usage | `docker stats --no-stream` |
| `docker inspect` | Detailed container metadata | `docker inspect web | grep IPAddress` |

### Git

| Command | Description | Example |
|---------|-------------|---------|
| `git init` | Initialize a repo | `git init -b main` |
| `git clone` | Clone a remote repo | `git clone git@github.com:user/repo.git` |
| `git add` | Stage changes | `git add -A` (all) |
| `git commit` | Commit staged changes | `git commit -m "feat: add login"` |
| `git push` | Push to remote | `git push origin main` |
| `git pull` | Pull from remote | `git pull --rebase` |
| `git branch` | List/create branches | `git branch -d old-branch` (delete) |
| `git checkout` | Switch branches | `git checkout -b feature/new` (create + switch) |
| `git merge` | Merge a branch | `git merge --no-ff feature/login` |
| `git rebase` | Reapply commits on tip | `git rebase -i HEAD~3` (interactive) |
| `git stash` | Temporarily save changes | `git stash push -m "wip"` |
| `git log` | View commit history | `git log --oneline --graph --all` |
| `git diff` | Show uncommitted changes | `git diff --staged` (staged) |
| `git reset` | Undo commits/changes | `git reset --soft HEAD~1` |
| `git bisect` | Binary search for bug commit | `git bisect start HEAD v1.0` |
| `git revert` | Revert a commit | `git revert HEAD` |
| `git tag` | Tag a commit | `git tag v1.0.0 && git push --tags` |

### npm

| Command | Description | Example |
|---------|-------------|---------|
| `npm init` | Create package.json | `npm init -y` |
| `npm install` | Install dependencies | `npm install express react` |
| `npm run` | Run a script | `npm run dev` |
| `npm test` | Run test script | `npm test -- --watch` |
| `npm build` | Run build script | `npm run build` |
| `npm publish` | Publish package | `npm publish --access public` |
| `npm audit` | Audit vulnerabilities | `npm audit fix` (auto-fix) |
| `npm ci` | Clean install from lockfile | `npm ci` |
| `npm outdated` | List outdated packages | `npm outdated` |
| `npm update` | Update packages | `npm update express` |
| `npm link` | Symlink a local package | `npm link ../my-lib` |
| `npm cache` | Manage npm cache | `npm cache clean --force` |
| `npm ls` | List installed packages | `npm ls --depth=0` |

### kubectl

| Command | Description | Example |
|---------|-------------|---------|
| `kubectl get` | List resources | `kubectl get pods -n production` |
| `kubectl describe` | Detailed resource info | `kubectl describe pod web-7f9b6` |
| `kubectl apply` | Create/update resources | `kubectl apply -f deploy.yaml` |
| `kubectl delete` | Delete resources | `kubectl delete pod web-7f9b6 --now` |
| `kubectl logs` | View pod logs | `kubectl logs -f deploy/web` |
| `kubectl exec` | Execute in a pod | `kubectl exec -it web-7f9b6 -- sh` |
| `kubectl port-forward` | Forward local port to pod | `kubectl port-forward svc/api 8080:80` |
| `kubectl rollout` | Manage deployments | `kubectl rollout undo deploy/api` |
| `kubectl scale` | Scale replicas | `kubectl scale deploy/web --replicas=5` |
| `kubectl config` | Manage kubeconfig | `kubectl config use-context prod` |
| `kubectl top` | Resource usage | `kubectl top pod -n monitoring` |
| `kubectl namespace` | Set namespace context | `kubectl config set-context --namespace=staging` |
| `kubectl auth` | Check permissions | `kubectl auth can-i create pods` |

## A.2 Common Error Message Quick-Reference

### TypeScript / JavaScript

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot read property 'x' of undefined` | Accessing property on `undefined` | Optional chaining: `obj?.x`; check the value exists before access |
| `x is not a function` | Variable expected to be a function holds something else | Check the import/assignment; verify it's callable |
| `Module not found: Can't resolve '...'` | Import path is wrong or package not installed | Verify path casing; run `npm install` if missing |
| `Cannot find module '...'` | Node cannot resolve the module | Check `node_modules`; ensure `package.json` exports are correct |
| `Unexpected token` | Syntax error (missing bracket, quote, etc.) | Lint the file; check for unmatched delimiters |
| `Maximum call stack size exceeded` | Infinite recursion | Add base case; increase stack limit temporarily for debugging |
| `Cannot read properties of null` | Accessing property on `null` | Null-check before access; use default values |
| `await is only valid in async function` | `await` used outside `async` | Mark the enclosing function as `async` |

### Node.js

| Error | Cause | Fix |
|-------|-------|-----|
| `ERR_MODULE_NOT_FOUND` | ESM import resolution failed | Use full path with extension; check `exports` in package.json |
| `EADDRINUSE` | Port already in use | Kill the process on that port or change your port |
| `ECONNREFUSED` | Connection rejected by target | Verify the target service is running and reachable |
| `ERR_REQUIRE_ESM` | Using `require()` on an ESM-only module | Use `import()` dynamic import or switch to ESM |
| `ERR_HTTP_HEADERS_SENT` | Setting headers after response sent | Check for double `res.json()` / `res.send()`; use `return` after sending |
| `ENOENT` | File or directory not found | Check file path; ensure the file exists |
| `ERR_SOCKET_BAD_PORT` | Invalid port number | Port must be 0–65535; use `parseInt` for env vars |
| `ERR_ASYNC_CALLBACK` | Async callback not invoked within time | Increase timeout; verify the callback is actually called |

### Docker

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot connect to the Docker daemon` | Docker engine not running | Start Docker Desktop; check `docker info` |
| `port is already allocated` | Port conflict with another container | Stop the conflicting container or use a different host port |
| `no space left on device` | Disk full | `docker system prune -a`; clean old images/volumes |
| `exec format error` | Binary architecture mismatch | Build for the correct platform: `--platform linux/amd64` |
| `denied: requested access to the resource is denied` | Not authenticated to registry | `docker login`; check repository permissions |
| `OCI runtime create failed` | Container runtime issue | Restart Docker; check WSL2/Linux subsystem |
| `Error response from daemon: driver failed programming external connectivity` | Network conflict | Restart Docker network: `docker network prune` |

### PostgreSQL

| Error | Cause | Fix |
|-------|-------|-----|
| `relation "x" does not exist` | Table or view not found | Check schema search path; verify table name and schema |
| `duplicate key violates unique constraint` | Trying to insert a duplicate value | Use `ON CONFLICT DO UPDATE` (upsert); check existing data |
| `cannot drop table because other objects depend on it` | Foreign key dependencies | `DROP TABLE ... CASCADE`; or drop dependent objects first |
| `connection refused` | Server not running or wrong port | Check `pg_isready`; verify `postgresql.conf` port |
| `FATAL: password authentication failed` | Wrong credentials | Reset password via `ALTER USER`; check `pg_hba.conf` |
| `deadlock detected` | Concurrent transactions deadlocked | Retry the transaction; enforce consistent lock ordering |
| `permission denied for table` | Insufficient privileges | `GRANT SELECT, INSERT ON table TO user;` |

### Next.js

| Error | Cause | Fix |
|-------|-------|-----|
| `Hydration failed because the initial UI does not match` | Server vs. client render mismatch | Use `useEffect` or dynamic import with `ssr: false` for browser-only code |
| `getStaticProps is not defined` | Missing export from page | Export `async function getStaticProps` (not a variable) |
| `Dynamic server usage: Route /... couldn't be rendered statically` | Using dynamic APIs in static rendering | Switch to `dynamic = 'force-dynamic'` or use `generateStaticParams` |
| `Error: ENOENT: no such file or directory` for pages | Missing file referenced in `pages` or `app` | Check file exists; verify `pageExtensions` in config |
| `Module parse failed: Unexpected token` | Webpack cannot process a file | Add appropriate loader or check the file for syntax errors |
| `Error: Image is missing required "src" property` | `<Image>` without valid `src` | Provide a valid string `src`; check dynamic imports |

### Git

| Error | Cause | Fix |
|-------|-------|-----|
| `merge conflict in file.txt` | Two branches modified same lines | Resolve manually: edit file, remove markers, `git add`, `git commit` |
| `failed to push some refs` | Remote has commits you don't have | `git pull --rebase` first, then push |
| `fatal: not a git repository` | Not inside a Git repo | Run `git init` or `cd` into the correct directory |
| `detached HEAD` | Checking out a commit directly | Create a branch: `git switch -c new-branch` |
| `fatal: refusing to merge unrelated histories` | Two unrelated repos merged | `git merge --allow-unrelated-histories` |
| `Your branch is ahead of 'origin/main' by 1 commit` | Local ahead of remote | `git push` to sync or `git reset --hard origin/main` to discard |
| `error: pathspec 'x' did not match any file(s)` | Typo in file name/path | Check spelling and path; use tab-completion |

## A.3 AI Prompt Templates Library

### Architecture & Planning

**System Design Prompt**
```
Design a [microservices/monolith/serverless] system for [brief description].
Requirements:
- Scale: [expected users/requests per second]
- Data: [data model overview, storage requirements]
- Constraints: [budget, latency, team size]
- Non-functional: [security, compliance, availability]

Provide:
1. Architecture diagram description (ASCII or component list)
2. Service boundaries and responsibilities
3. Data flow for the primary use case
4. Key technology choices with rationale
5. Potential bottlenecks and mitigations
```

**API Contract Generation**
```
Generate an OpenAPI 3.0 spec for a [REST/GraphQL/gRPC] API that:
- Resource: [resource name, e.g. "User"]
- Operations: [CRUD or specific endpoints]
- Auth: [JWT / API key / OAuth2]
- Error format: [standard error shape]

Include: endpoints, request/response schemas, status codes, auth flow.
```

**Database Schema Design**
```
Design a PostgreSQL schema for [domain description].
Entities: [list key entities and their relationships]
Queries: [list the top 5 query patterns]
Constraints: [unique, check, foreign key rules]

Output: CREATE TABLE statements with indexes, foreign keys, and a migration strategy.
```

### Backend

**API Endpoint Implementation**
```
Implement a [method] [path] endpoint in [framework/language].
- Request body shape: [JSON shape]
- Response shape: [JSON shape]
- Business logic: [description]
- Error cases: [list error scenarios and status codes]
- Database query: [SQL or ORM details]

Include: input validation, error handling, logging, and a unit test skeleton.
```

**Auth Setup**
```
Set up [JWT / session / OAuth2] authentication in [framework/language].
- User model fields: [email, passwordHash, role, etc.]
- Auth flows: [login, signup, refresh, logout]
- Password policy: [min length, special chars, hashing algo]
- Protected routes: [list which routes require auth]

Provide: middleware/guard implementation, token management, and security best practices.
```

**Database Migration**
```
Write a migration script to [add/alter/drop] table [table_name] in [DB type].
- Schema changes: [column additions, type changes, constraints]
- Data migration: [transform or backfill existing rows]
- Rollback plan: [how to revert]
- Zero-downtime considerations: [expand/contract pattern]
```

**Test Writing**
```
Write [unit/integration/e2e] tests for [component/module] using [testing framework].
- Coverage targets: [line/branch/function %]
- Key scenarios: [happy path, error cases, edge cases]
- Mocking strategy: [which services to mock/fake]
- Fixtures: [test data setup]

Follow the existing test patterns in [file path].
```

### Frontend

**Component Generation**
```
Create a [name] component in [React/Vue/Svelte].
- Props: [list props with types and defaults]
- States: [loading, empty, error, success]
- Accessibility: [ARIA roles, keyboard navigation]
- Styling: [Tailwind / CSS modules / styled-components]
- Behavior: [click handlers, form submission, API calls]

Include: component file, Storybook story, and a basic test.
```

**Form Creation**
```
Build a form for [purpose] using [form library].
- Fields: [field names, types, validation rules]
- Submission: [API endpoint, method, payload]
- UX: [optimistic updates, error display, disabled states]
- Accessibility: [labels, error announcements, focus management]
```

**Page Layout**
```
Create a page layout for [route] using [framework].
- Sections: [header, sidebar, main content, footer]
- Responsive breakpoints: [mobile, tablet, desktop]
- Data fetching: [client/server side, caching strategy]
- Loading state: [skeleton, spinner, progressive loading]
```

**Accessibility Audit**
```
Audit this component/page for WCAG 2.1 AA compliance.
Check for:
1. Color contrast ratios (minimum 4.5:1)
2. Keyboard navigation (tab order, focus indicators)
3. Screen reader support (ARIA labels, roles, live regions)
4. Form error announcements
5. Alternative text for images

For each issue: provide the element, the WCAG criterion violated, and the fix.
```

### Debugging

**Stack Trace Analysis**
```
Analyze this error stack trace:

[paste stack trace here]

For each frame in the stack:
1. Identify the failing function and line
2. Explain the likely root cause
3. Suggest a fix with code example
4. Flag any anti-patterns that contributed
```

**Performance Profiling**
```
Profile the [page/endpoint] for performance bottlenecks.
- Load time: [current value] target [target value]
- Tools used: [Lighthouse, Chrome DevTools, k6, OpenTelemetry]
- Suspicious areas: [slow queries, large bundles, render delays]

Provide: top 3 bottlenecks ranked by impact with specific optimization suggestions.
```

**Bug Diagnosis**
```
I'm seeing a bug: [description]
- Environment: [OS, browser, Node version]
- Steps to reproduce: [numbered steps]
- Expected: [what should happen]
- Actual: [what happens]
- Recent changes: [PRs or commits before bug appeared]

Hypothesize the root cause and propose a minimal fix or investigation plan.
```

### Code Review

**Security Review**
```
Review this code for security vulnerabilities:
[paste code or link]

Focus on:
1. Injection (SQL, XSS, command)
2. Authentication and authorization flaws
3. Sensitive data exposure
4. Insecure deserialization
5. Dependency vulnerabilities
6. Rate limiting and DOS protection

For each finding: severity (Critical/High/Medium/Low), location, and remediation.
```

**Performance Review**
```
Review this code for performance issues:
[paste code or link]

Check for:
1. N+1 queries and inefficient database access
2. Unnecessary re-renders or recomputation
3. Memory leaks (closures, timers, subscriptions)
4. Large bundle sizes / tree-shaking opportunities
5. Blocking operations on the main thread
6. Missing caching opportunities
```

**Architecture Review**
```
Review this pull request for architectural soundness:
[PR link or description]

Evaluate:
1. Does this follow the established architecture patterns?
2. Are service boundaries respected?
3. Is error handling consistent and appropriate?
4. Is the change testable and tested?
5. Will this scale / be maintainable?
6. Are there better alternatives?
```

### Documentation

**README Generation**
```
Generate a README for [project name], a [1-line description].
Sections:
- Overview (2-3 sentences)
- Prerequisites (Node version, OS, etc.)
- Quick Start (install + run)
- Project Structure (key directories)
- Configuration (env vars, config files)
- Available Scripts
- Deployment
- Contributing (link to CONTRIBUTING.md)
- License
```

**API Docs**
```
Generate API documentation for [file/endpoint] following the existing doc style.
For each endpoint:
- Purpose (1 sentence)
- Method and path
- Request headers and body
- Response shape and status codes
- Error responses
- Example curl command
```

**ADR Creation**
```
Create an Architecture Decision Record for [decision title].
Context: [background, problem statement]
Drivers: [key factors influencing the decision]
Options: [list considered alternatives]
Decision: [chosen option]
Consequences: [positive and negative trade-offs]
```

### DevOps

**Dockerfile Generation**
```
Write a production-grade multi-stage Dockerfile for a [language] app.
- Base image: [node/python/go/rust, version]
- Build stage: [dependencies, compilation, tests]
- Runtime stage: [minimal base, non-root user, security scan]
- Port: [port number]
- Health check: [command and interval]
- Optimizations: [layer caching, .dockerignore, size reduction]
```

**CI/CD Pipeline**
```
Create a CI/CD pipeline for [platform - GitHub Actions / GitLab CI / CircleCI].
- Triggers: [push to main, PRs, tags]
- Stages: lint → test → build → deploy
- Testing: [unit, integration, e2e]
- Deployment: [staging, production, rollback strategy]
- Notifications: [Slack, email on failure]
- Secrets: [list required secrets and how to set them]
```

**Kubernetes Manifest**
```
Generate Kubernetes manifests for [service name].
- Deployment: [replicas, resources, probes, rolling update]
- Service: [ClusterIP / LoadBalancer, ports]
- ConfigMap: [non-sensitive config]
- Secret: [sensitive data - use placeholders]
- Ingress: [host, TLS, annotations]
- HPA: [CPU/memory thresholds, min/max replicas]
```

## A.4 Architecture Decision Record (ADR) Templates

### Template 1: Standard ADR

```markdown
# ADR-NNN: [Title]

## Status
[Proposed / Accepted / Deprecated / Superseded by ADR-NNN]

## Context
[Describe the problem, constraints, and background that led to this decision.
Include relevant forces like business requirements, technical constraints,
team capabilities, timeline, etc.]

## Decision Drivers
- [Driver 1]
- [Driver 2]
- [Driver 3]

## Considered Options
- **Option A**: [brief description]
  - Pros: [list]
  - Cons: [list]
- **Option B**: [brief description]
  - Pros: [list]
  - Cons: [list]

## Decision
We chose **[Option A]** because [brief justification mapping back to drivers].

## Consequences
- **Positive**: [benefit 1], [benefit 2]
- **Negative**: [trade-off 1], [trade-off 2]
- **Mitigation**: [how we address negative consequences]

## Compliance
[How will we enforce this decision? Code review? Linting? Automation?]

## Notes
[References, links to related ADRs, discussions, RFCs]
```

### Template 2: Lightweight ADR

```markdown
# ADR-NNN: [Title]

**Status**: [Accepted / Deprecated]

**Context**: [1-2 sentences]

**Decision**: [1 sentence]

**Rationale**: [2-3 sentences]

**Consequences**: [1 sentence each for pros and cons]
```

### Template 3: Superseding ADR

```markdown
# ADR-NNN: [Title - replaces ADR-XXX]

## Status
Accepted (Supersedes ADR-XXX)

## Superseded Decision
ADR-XXX decided to [summarize old decision].

## Why We Are Changing
[Describe what changed: new requirements, lessons learned, scale, cost, etc.]

## New Decision
[Describe the new approach.]

## Migration Plan
1. [Step 1]
2. [Step 2]
3. [Step 3]

## Consequences
- **Positive**: [compared to old decision]
- **Negative**: [compared to old decision]
- **Rollback**: [how to revert if needed]
```

### Example: ADR for Choosing a Database

```markdown
# ADR-001: Use PostgreSQL as Primary Database

## Status
Accepted

## Context
We need a primary data store for a multi-tenant SaaS application with
complex relational queries, strong consistency requirements, and
JSON document storage for flexible user-configurable fields.

## Decision Drivers
- Strong consistency and ACID compliance for financial transactions
- Complex reporting queries with joins and aggregation
- JSON/JSONB support for user-configurable schema fields
- Team familiarity with relational databases
- Managed service availability (RDS, Cloud SQL)

## Considered Options
- **PostgreSQL**: ACID, JSONB, mature ecosystem, team knows SQL
- **MongoDB**: flexible schema, great for document data, weaker joins
- **MySQL**: similar to Postgres but weaker JSON support and indexing

## Decision
We chose PostgreSQL for its ACID compliance, JSONB column type,
excellent query optimization, and strong managed service support.

## Consequences
- **Positive**: Reliable transactions, powerful queries, JSON flexibility
- **Negative**: Schema migrations require more discipline than NoSQL
- **Mitigation**: Use migration tooling (node-pg-migrate) with CI-enforced reviews

## Compliance
All new tables must include a corresponding migration file. PRs with
schema changes require database review.
```

### Example: ADR for Adopting a Framework

```markdown
# ADR-002: Adopt Next.js App Router for Web Application

## Status
Accepted

## Context
The team is building a content-heavy web application that needs SSR,
static generation for SEO, and client-side interactivity. We evaluated
multiple React frameworks.

## Decision Drivers
- SEO requirements for public content pages
- Developer productivity and ecosystem
- Deployment simplicity
- Built-in image optimization and font loading

## Considered Options
- **Next.js App Router**: React server components, file-based routing, Vercel
- **Remix**: nested routes, web standards focus, smaller ecosystem
- **Vite + React Router**: more control, no SSR out of the box

## Decision
We chose Next.js App Router for its hybrid rendering (SSG/SSR/ISR),
excellent developer experience, and zero-config deployment.

## Consequences
- **Positive**: Automatic code splitting, image optimization, easy deploys
- **Negative**: App Router is newer, some patterns still evolving
- **Mitigation**: Pin Next.js version; document gotchas in team wiki

## Compliance
All new pages must use the App Router conventions (`layout.tsx`, `page.tsx`).
Pages Router is considered legacy.
```

### Example: ADR for API Design

```markdown
# ADR-003: RESTful API with Resource-Oriented URLs

## Status
Accepted

## Context
We are designing the public API for our platform. The API needs to be
intuitive, versioned, and support both internal and external consumers.

## Decision Drivers
- Easy to learn and use for external developers
- Language-agnostic design
- Cacheable responses
- Long-term evolvability

## Considered Options
- **REST (resource-oriented)**: Standard HTTP methods, predictable URLs
- **GraphQL**: Flexible queries, single endpoint, client-driven
- **gRPC**: Strong typing, streaming, binary protocol

## Decision
We chose RESTful design with resource-oriented URLs because it is the
most universal, works well with HTTP caching, and is familiar to the
broadest developer audience.

## Consequences
- **Positive**: Universal compatibility, great caching, simple tooling
- **Negative**: Over-fetching/under-fetching, multiple round-trips for complex UIs
- **Mitigation**: Support sparse fieldsets (`?fields=id,name`) and bulk endpoints
  where performance demands it

## Compliance
All endpoints must follow the naming convention:
`/v1/resources/:id/sub-resources/:subId`. Use OpenAPI 3.0 spec reviewed
in every API PR.
```
