---
title: CI/CD Pipelines
subtitle: Automated Testing and Deployment with GitHub Actions
description: Automate everything. Set up GitHub Actions to run tests on every pull request and deploy to production automatically when code is merged to main. Never manually deploy again.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 20 completed
  - GitHub repository with code
learningObjectives:
  - Understand the difference between CI and CD using the assembly line analogy
  - Write a GitHub Actions workflow that runs tests on every PR
  - Write a deployment workflow that deploys on merge to main
  - Use matrix builds to test across Node.js versions
  - Cache dependencies to speed up pipeline execution
keyConcepts:
  - Continuous Integration (CI)
  - Continuous Deployment (CD)
  - GitHub Actions Workflows
  - Matrix Builds
  - Dependency Caching
  - Environment-Specific Deployments
---

# Chapter 23: CI/CD Pipelines

## 23.1 The Assembly Line Analogy

Imagine a car factory where every car is hand-built by a single person from start to finish. Each car takes months, and the quality depends entirely on that person's skill that day.

Now imagine an **assembly line**: standardized stations, automated quality checks, repeatable processes. Every car that leaves the factory is identical and reliable.

**CI/CD** is the assembly line for software:

- **CI (Continuous Integration)** — Every change is automatically tested. If the tests pass, the change is "good."
- **CD (Continuous Deployment)** — Every good change is automatically deployed to production.

**Why CI/CD matters:**

1. **Catch bugs early** — A broken PR never reaches production
2. **Ship faster** — No manual steps between "merge" and "deploy"
3. **Consistency** — Every deploy follows the exact same steps
4. **Team confidence** — "Is main deployable?" The answer is always yes
5. **Audit trail** — Every deploy is linked to a specific commit and PR

## 23.2 Continuous Integration

CI means: **every time someone pushes code, run the tests.**

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - run: npm ci

      - run: npm run lint

      - run: npm run test

      - run: npm run build
```

This workflow:
- Runs on every PR and every push to main
- Checks out the code
- Sets up Node.js
- Installs dependencies (clean install)
- Runs linter, tests, and build

If any step fails, the PR is blocked from merging.

## 23.3 Continuous Deployment

CD means: **every time code is merged to main, deploy it.**

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - run: npm ci
      - run: npm run build

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### Deploying to Railway

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build

      - name: Deploy to Railway
        uses: bervproject/railway-deploy@v1
        with:
          railway-token: ${{ secrets.RAILWAY_TOKEN }}
          service-name: my-api
```

### Deploying to AWS (EC2 via SSH)

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run build

      - name: Copy files to server
        uses: appleboy/scp-action@v0.1.7
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ubuntu
          key: ${{ secrets.EC2_SSH_KEY }}
          source: "dist/,package.json"
          target: "/home/ubuntu/my-app"

      - name: Restart application
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ubuntu
          key: ${{ secrets.EC2_SSH_KEY }}
          script: |
            cd /home/ubuntu/my-app
            npm ci --only=production
            pm2 restart my-app
```

## 23.4 Matrix Builds

Test across multiple versions or configurations:

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18, 20, 22]

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm ci
      - run: npm test
```

GitHub Actions runs the job in parallel for each matrix combination. You can also matrix across operating systems:

```yaml
strategy:
  matrix:
    os: [ubuntu-latest, windows-latest, macos-latest]
    node-version: [18, 20]
```

## 23.5 Dependency Caching

Installing dependencies every time is slow. Cache `node_modules` across runs:

```yaml
steps:
  - uses: actions/checkout@v4

  - uses: actions/setup-node@v4
    with:
      node-version: 20
      cache: 'npm'

  - run: npm ci
```

The `cache: 'npm'` option automatically caches `~/.npm` based on `package-lock.json` hash. Restoring from cache takes seconds instead of minutes.

For custom caching:

```yaml
- uses: actions/cache@v4
  with:
    path: ~/.npm
    key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-node-
```

## 23.6 Secrets and Environment Variables

Never hardcode secrets in workflow files:

```yaml
- name: Deploy
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
    JWT_SECRET: ${{ secrets.JWT_SECRET }}
  run: npm run deploy
```

Set secrets at **GitHub → Settings → Secrets and variables → Actions**.

## 23.7 Deployment Environments

GitHub Environments let you control deployments with approvals and track deploy history:

```yaml
jobs:
  deploy-staging:
    runs-on: ubuntu-latest
    environment:
      name: staging
      url: https://staging.myapp.com
    steps:
      - run: echo "Deploying to staging..."

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://myapp.com
    steps:
      - run: echo "Deploying to production..."
```

With **required reviewers** on the production environment, a deploy needs manual approval — safety without sacrificing automation.

## 23.8 Common Workflow Patterns

### Pattern 1: Test + Deploy (Monorepo)

```yaml
name: CI/CD

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - run: echo "Deploying to production..."
```

### Pattern 2: Skip CI for docs-only changes

```yaml
on:
  push:
    branches: [main]
    paths-ignore:
      - '**.md'
      - 'docs/**'
```

### Pattern 3: Scheduled tasks

```yaml
on:
  schedule:
    - cron: '0 3 * * *'  # Run at 3 AM daily
```

## 23.9 Monitoring CI/CD

GitHub Actions provides:

- **Real-time logs** for every step
- **Annotations** for lint and test failures (shown inline in PRs)
- **Status badges** for your README

```markdown
![CI Status](https://github.com/username/repo/actions/workflows/ci.yml/badge.svg)
```

### Handling failures

- **CI failure** — Block the PR. Require status checks in branch protection rules.
- **Deploy failure** — Roll back automatically or alert the team via Slack/email.

```yaml
steps:
  - run: npm run deploy
  - if: failure()
    run: |
      curl -X POST -H 'Content-type: application/json' \
        --data '{"text":"Deploy failed for ${{ github.repository }}"}' \
        ${{ secrets.SLACK_WEBHOOK_URL }}
```

---

## Key Takeaways

- CI runs tests automatically on every push — catch failures before they reach production.
- CD deploys every passing change to production — no manual steps needed.
- GitHub Actions workflows are YAML files in `.github/workflows/`.
- Matrix builds test across Node.js versions and OS platforms in parallel.
- Caching `node_modules` speeds up pipeline execution from minutes to seconds.
- Use GitHub Environments for manual approval gates on production deploys.

## Common Pitfalls

- ❌ Committing secrets to the repository — always use GitHub Secrets.
- ❌ Running CI on every push to every branch — constrain to relevant branches with `branches:` or `paths-ignore:`.
- ❌ Forgetting `npm ci` vs `npm install` — `npm ci` is faster and uses `package-lock.json` exactly.
- ❌ Not caching dependencies — every workflow run installs from scratch, wasting minutes.
- ❌ Deploying without running tests first — use `needs:` to enforce ordering.
- ❌ No rollback plan — every deploy should be revertible with a single click or command.
