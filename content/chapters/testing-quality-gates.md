---
title: Testing & Quality Gates
subtitle: Building an Automated Safety Net for Your Code
description: Set up a comprehensive CI/CD testing pipeline with GitHub Actions, TypeScript strict mode, Vitest, Testcontainers, Pact contract tests, Playwright E2E tests, and security scanning with Dependabot and CodeQL.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 1-6 completed
  - Node.js 20+ installed
  - Docker Desktop installed and running
  - A GitHub account
  - Git configured with SSH
learningObjectives:
  - Configure TypeScript strict mode and ESLint
  - Write and run Vitest unit tests with 80% coverage
  - Set up Testcontainers for integration tests
  - Implement Pact contract tests between services
  - Write Playwright E2E tests
  - Build a GitHub Actions CI pipeline with quality gates
  - Configure Dependabot and CodeQL for security
keyConcepts:
  - CI/CD Pipeline
  - Quality Gates
  - TypeScript Strict Mode
  - Unit Testing (Vitest)
  - Integration Testing (Testcontainers)
  - Contract Testing (Pact)
  - E2E Testing (Playwright)
  - SAST (CodeQL)
  - Dependency Scanning
---

# Chapter 9: Testing & Quality Gates

## Building an Automated Safety Net for Your Code

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Configure TypeScript strict mode and ESLint
- ✅ Write Vitest unit tests with 80% coverage
- ✅ Set up Testcontainers for integration tests
- ✅ Implement Pact contract tests
- ✅ Write Playwright E2E tests
- ✅ Build a GitHub Actions CI pipeline with quality gates
- ✅ Configure Dependabot and CodeQL

---

### ⏱️ Time Estimate: 2-3 hours

### 📋 Prerequisites
- Chapters 1-6 completed, Node.js 20+, Docker Desktop, GitHub account

---

## 7.1 The Testing Pyramid & Quality Gates

A quality gate is an automated checkpoint code must pass before progressing through delivery.

```
                    ╱╲
                   ╱  ╲
                  ╱ E2E╲           Layer          Tool          Speed    Confidence
                 ╱______╲         ──────────────────────────────────────────────
                ╱        ╲        Lint & Type    TS + ESLint   ~10s     Low
               ╱Contract  ╲       Unit           Vitest        ~30s     Medium
              ╱  Tests     ╲      Integration    Testcontainers~2min    High
             ╱______________╲     Contract       Pact          ~1min    High
            ╱                ╲    E2E            Playwright    ~5min    Very High
           ╱ Integration      ╲   Security       CodeQL+Dep    ~10min   Critical
          ╱   Tests            ╲
         ╱______________________╲
        ╱                        ╲
       ╱     Unit Tests           ╲
      ╱     (Fast, Many)           ╲
     ╱______________________________╲
```

---

## 7.2 TypeScript Strict Mode & ESLint

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true
  }
}
```

```javascript
// eslint.config.js
import tseslint from 'typescript-eslint';
export default tseslint.config(...tseslint.configs.strict, {
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
});
```

Pre-commit hook:

```bash
npm install -D husky lint-staged
npx husky init
```

```json
{ "lint-staged": { "*.ts": ["eslint --fix", "prettier --write"],
                    "*.tsx": ["eslint --fix", "prettier --write"] } }
```

---

## 7.3 Vitest Unit Tests (80% Coverage)

```bash
npm install -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom jsdom
```

```typescript
// vitest.config.ts
export default defineConfig({
  test: { environment: 'jsdom', globals: true, setupFiles: ['./src/test/setup.ts'],
    coverage: { provider: 'v8', reporter: ['text', 'json-summary', 'html'],
      thresholds: { statements: 80, branches: 75, functions: 80, lines: 80 },
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: ['src/test/**', '**/*.d.ts', '**/*.test.*'] } },
});
```

```typescript
// src/lib/formatCurrency.test.ts
describe('formatCurrency', () => {
  it('formats USD correctly', () => expect(formatCurrency(1234.56, 'USD')).toBe('$1,234.56'));
  it('handles zero', () => expect(formatCurrency(0, 'USD')).toBe('$0.00'));
  it('throws on invalid currency', () => expect(() => formatCurrency(100, 'XYZ')).toThrow('Unsupported currency'));
});
```

Run: `npx vitest run --coverage`. CI **fails** if coverage drops below 80%.

---

## 7.4 Testcontainers Integration Tests

Test with real Docker containers instead of mocks.

```bash
npm install -D @testcontainers/postgresql @testcontainers/redis
```

```typescript
describe('UserRepository', () => {
  let container, client;
  beforeAll(async () => {
    container = await new PostgreSqlContainer().withDatabase('testdb').start();
    client = new Client({ connectionString: container.getConnectionUri() });
    await client.connect();
    await client.query(`CREATE TABLE users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL, name TEXT NOT NULL)`);
  }, 30000);
  afterAll(async () => { await client.end(); await container.stop(); });

  it('inserts and retrieves a user', async () => {
    await client.query('INSERT INTO users (email, name) VALUES ($1, $2)', ['alice@test.com', 'Alice']);
    const { rows } = await client.query('SELECT * FROM users WHERE email = $1', ['alice@test.com']);
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe('Alice');
  });
});
```

| Container | Use Case |
|-----------|----------|
| PostgreSQL | Database CRUD, migrations |
| Redis | Caching, sessions |
| LocalStack | AWS S3, SQS |
| Kafka | Event streaming |

---

## 7.5 Pact Contract Tests

Consumer (frontend) and provider (backend) agree on API shape.

```typescript
const provider = new PactV3({ consumer: 'FrontendApp', provider: 'UserService' });
it('returns a user by ID', async () => {
  provider.given('a user with ID 1 exists')
    .uponReceiving('a request for user 1')
    .withRequest({ method: 'GET', path: '/api/users/1', headers: { Accept: 'application/json' } })
    .willRespondWith({ status: 200, body: { id: MatchersV3.string('1'), name: MatchersV3.string('Alice') } });
  await provider.executeTest(async (mockServer) => {
    const user = await new API(mockServer.url).getUser('1');
    expect(user.name).toBe('Alice');
  });
});
```

```bash
npx pact-broker publish ./pacts --broker-base-url=$PACT_BROKER_URL
npx pact-provider-verifier --provider-base-url=http://localhost:3001 --pact-broker-base-url=$PACT_BROKER_URL
```

---

## 7.6 Playwright E2E Tests

```bash
npm install -D @playwright/test && npx playwright install chromium
```

```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './e2e',
  retries: process.env.CI ? 2 : 0,
  reporter: [['html'], ['json', { outputFile: 'playwright-report.json' }]],
  use: { baseURL: process.env.BASE_URL || 'http://localhost:3000', trace: 'on-first-retry', screenshot: 'only-on-failure' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
```

```typescript
test.describe('User Management Flow', () => {
  test('create and view a new user', async ({ page }) => {
    await page.goto('/users');
    await page.click('[data-testid="add-user"]');
    await page.fill('[name="name"]', 'Bob');
    await page.fill('[name="email"]', 'bob@example.com');
    await page.click('[data-testid="submit"]');
    await expect(page.locator('text=Bob')).toBeVisible();
  });
  test('shows validation errors on empty form', async ({ page }) => {
    await page.goto('/users/add');
    await page.click('[data-testid="submit"]');
    await expect(page.locator('[data-testid="error-name"]')).toHaveText('Name is required');
  });
});
```

---

## 7.7 GitHub Actions CI Pipeline

```yaml
# .github/workflows/ci.yml
name: CI Pipeline
on: [push, pull_request]
concurrency: { group: ${{ github.workflow }}-${{ github.ref }}, cancel-in-progress: true }
jobs:
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci && npx tsc --noEmit && npx eslint src/

  unit-tests:
    needs: lint-and-typecheck
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci && npx vitest run --coverage
      - uses: actions/upload-artifact@v4
        with: { name: coverage-report, path: coverage/ }

  integration-tests:
    needs: unit-tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npx vitest run --config vitest.integration.config.ts

  e2e-tests:
    needs: integration-tests
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_DB: test, POSTGRES_USER: test, POSTGRES_PASSWORD: test }
        ports: [5432:5432]
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npx playwright install --with-deps && npx playwright test

  security-scan:
    needs: lint-and-typecheck
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with: { languages: javascript-typescript }
      - uses: github/codeql-action/analyze@v3
```

---

## 7.8 Dependabot & Renovate

**Dependabot:**
```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly, day: monday }
    open-pull-requests-limit: 10
    labels: [dependencies, automated]
    groups:
      dev-dependencies: { patterns: ["@types/*", "eslint*", "vitest"] }
      react: { patterns: ["react", "react-dom"] }
  - package-ecosystem: docker
    directory: /
    schedule: { interval: monthly }
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly }
```

**Renovate (more flexible):**
```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended", "group:allNonMajor"],
  "labels": ["dependencies", "renovate"],
  "packageRules": [
    { "matchUpdateTypes": ["patch"], "automerge": true },
    { "matchDepTypes": ["devDependencies"], "automerge": true }
  ],
  "vulnerabilityAlerts": { "labels": ["security"], "automerge": true }
}
```

---

## 7.9 CodeQL SAST Scanning

```yaml
# .github/workflows/codeql.yml
name: CodeQL
on: { push: { branches: [main] }, pull_request: { branches: [main] }, schedule: [{ cron: '0 6 * * 1' }] }
jobs:
  analyze:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with: { languages: javascript-typescript, queries: security-and-quality }
      - uses: github/codeql-action/analyze@v3
```

| Query Suite | What It Finds |
|-------------|---------------|
| `security-extended` | SQL injection, XSS, path traversal |
| `security-and-quality` | Security + code quality (recommended) |

---

## 7.10 Putting It All Together

```
┌──────────────────────────────────────────────────────────────┐
│                      DEVELOPER PUSH                          │
└──────────────────────┬───────────────────────────────────────┘
                       ▼
┌──────────────────────────────────────────────────────────────┐
│              PRE-COMMIT (Husky + lint-staged)                │
│           • ESLint fix   • Prettier   • Type check           │
└──────────────────────┬───────────────────────────────────────┘
                       ▼
┌──────────────────────────────────────────────────────────────┐
│                  GITHUB ACTIONS CI PIPELINE                  │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│   │ Lint &   │  │  Unit    │  │  Integr  │  │   E2E    │   │
│   │ Type     │  │  80% cov │  │  Contain │  │Playwright│   │
│   │ (~30s)   │  │  (~30s)  │  │  (~2m)   │  │  (~5m)   │   │
│   └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
│        │              │             │              │          │
│   ┌────▼─────┐  ┌────▼─────┐  ┌────▼─────┐       │          │
│   │  CodeQL  │  │ Contract │  │Security  │       │          │
│   │  SAST    │  │  Pact    │  │Scanning  │       │          │
│   │  (~3m)   │  │  (~1m)   │  │Dep.+Audit│       │          │
│   └──────────┘  └──────────┘  └──────────┘       │          │
└──────────────────────┬──────────────────────────────┬────────┘
                       ▼                               ▼
              ┌───────────────┐           ┌────────────────────┐
              │ MERGE TO MAIN │           │  ALL GATES PASS    │
              └───────────────┘           └────────────────────┘
```

---

## 7.11 Key Takeaways

| Concept | Tool | Purpose |
|---------|------|---------|
| Static Analysis | TypeScript strict + ESLint | Catch errors before runtime |
| Unit Tests | Vitest | Test isolated logic fast |
| Integration Tests | Testcontainers | Test with real dependencies |
| Contract Tests | Pact | Ensure API compatibility |
| E2E Tests | Playwright | Test full user flows |
| SAST | CodeQL | Find security vulnerabilities |
| Dependency Scanning | Dependabot / Renovate | Keep dependencies safe |
| CI Pipeline | GitHub Actions | Enforce all gates automatically |

---

## 🎯 Chapter 8 Exercises

### Exercise 1: Configure Quality Gates (30 min)
Add TypeScript strict mode, ESLint rules, Vitest with 80% coverage, and lint-staged to an existing project. Run `npx vitest run --coverage` to verify.

### Exercise 2: Write Integration Tests (30 min)
Install `@testcontainers/postgresql`, start a PostgreSQL container, run a migration, insert data, and read it back in a real test.

### Exercise 3: Write a Pact Contract Test (30 min)
Create a consumer test defining expected API response, generate a pact file, and verify it against the provider.

### Exercise 4: Build the Full CI Pipeline (45 min)
Create `.github/workflows/ci.yml` with parallel lint + typecheck + CodeQL, unit tests with coverage, integration tests, and E2E tests. Push to GitHub and verify.

---

## 📚 Chapter 8 Prompt Library

### Prompt 7.1: Testing Strategy Generator
```
Act as a Senior QA Engineer. Generate a complete testing strategy for my project.
Project: [DESCRIBE - stack, architecture, integrations]
Output: testing pyramid with tools, priority-ordered test cases per layer,
CI pipeline stages with runtimes, test data strategy, environment requirements
Format: Table per layer (test name, scenario, assertions, priority)
```

### Prompt 7.2: Contract Test Creator
```
Act as a Backend Engineer writing contract tests.
API endpoints: [LIST with request/response shapes]
Create Pact consumer tests for: happy path, 404/400 errors, pagination, auth failures
Output: Complete test file with Pact v3 matchers and provider states
```

### Prompt 7.3: CI Pipeline Auditor
```
Act as a DevOps Engineer. Audit these files:
.github/workflows/ci.yml [PASTE] .github/dependabot.yml [PASTE]
Evaluate: parallelization, caching, security posture, failure handling, cost optimization
Output: Prioritized improvements with before/after YAML snippets
```

### Prompt 7.4: Test Data Factory
```
Act as a test data specialist. Create a factory system.
Domain models: [User, Order, Product] with associations
Requirements: type-safe, Faker.js, overridable defaults, bulk creation
Output: Complete factory.ts with types and usage examples
```

---

## ✅ Chapter 8 Completion Checklist

- [ ] TypeScript strict mode enabled with no errors
- [ ] ESLint configured with TypeScript rules, zero warnings
- [ ] Husky pre-commit hook running linters
- [ ] Vitest unit tests with 80%+ coverage
- [ ] Testcontainers integration tests for one real dependency
- [ ] Pact contract test for at least one API endpoint
- [ ] Playwright E2E test for the main user flow
- [ ] GitHub Actions CI pipeline with all quality gates
- [ ] Dependabot or Renovate configured
- [ ] CodeQL scanning enabled on the repository

---

## 🔗 Next Chapter

**Chapter 9: Infrastructure as Code & Deployment** — Terraform for cloud provisioning, multi-stage Dockerfiles, Helm charts, ArgoCD GitOps, External Secrets Operator, cert-manager TLS, and blue-green deployment strategies.
