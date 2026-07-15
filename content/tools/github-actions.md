---
title: GitHub Actions
category: CI/CD
difficulty: Intermediate
---

## What it is

GitHub Actions is a CI/CD (Continuous Integration / Continuous Deployment) platform built into GitHub. It lets you automate software workflows directly from your repository — building, testing, packaging, releasing, and deploying code — without needing a separate CI server like Jenkins or GitLab CI.

Workflows are defined as YAML files stored in `.github/workflows/` and triggered by GitHub events (push, pull request, issue creation, release publish, cron schedule, or external webhooks). GitHub provides **hosted runners** (Linux, Windows, macOS) and supports **self-hosted runners** for custom environments.

GitHub Actions is unique because:

- It is deeply integrated with GitHub — PR checks, status badges, environment protection rules, and deployment gates all work natively.
- The **Actions Marketplace** contains thousands of pre-built actions for common tasks (checkout code, set up Node.js, Docker login, deploy to AWS).
- **Matrix builds** let you test across multiple OS/version combinations in parallel.

## Why it's used in the textbook

GitHub Actions is the CI/CD system used throughout **Chapter 7 (CI/CD)** . The textbook uses it to:

- **Run automated tests on every PR** — linting, type-checking, unit tests, and integration tests.
- **Build and push Docker images** — multi-stage builds pushed to GitHub Container Registry.
- **Deploy to staging environments** — automatically deploy the `main` branch to a staging environment after tests pass.
- **Deploy to production with approvals** — require team lead approval before deploying to production.
- **Run database migrations** — as part of the deployment workflow, run Prisma migrations against the production database.
- **Cache dependencies** — speed up builds by caching `node_modules`, Docker layers, and Next.js build output.

Every code change in the textbook's sample application goes through a GitHub Actions pipeline before reaching production.

## Key concepts explained simply

### Workflows

A **workflow** is a configurable automated process defined as a YAML file in `.github/workflows/`. Each workflow has:

- **Triggers** — events that start the workflow (`on: push`, `pull_request`, `schedule`, `workflow_dispatch`).
- **Jobs** — units of work that run on a runner. Jobs run in parallel by default but can be configured to run sequentially using `needs`.
- **Steps** — individual tasks within a job (run a script, execute an action, invoke a CLI command).

```yaml
# .github/workflows/ci.yml — minimal workflow
name: CI
on: push

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm test
```

### Jobs & Steps

**Jobs** are the logical grouping of **steps**. Each job runs on a fresh runner instance. Steps within a job share the filesystem (so `npm ci` makes `node_modules` available for `npm test`).

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run lint

  test:
    runs-on: ubuntu-latest
    needs: lint  # Waits for lint to pass before starting
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm test
      - run: npm run build
```

Key step types:

| Action | Purpose | Example |
|---|---|---|
| `actions/checkout` | Check out the repository | `uses: actions/checkout@v4` |
| `actions/setup-node` | Install a Node.js version | `uses: actions/setup-node@v4` |
| `actions/cache` | Cache dependencies | `uses: actions/cache@v4` |
| `actions/upload-artifact` | Upload build artifacts | `uses: actions/upload-artifact@v4` |
| `docker/login-action` | Log in to a container registry | `uses: docker/login-action@v3` |
| `docker/build-push-action` | Build and push Docker images | `uses: docker/build-push-action@v5` |

### Matrix Builds

A **matrix** strategy runs a job multiple times with different combinations of variables. This lets you test across many environments with minimal YAML duplication.

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
        node-version: [18, 20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm ci
      - run: npm test
```

This runs 6 jobs (2 OS × 3 Node versions) in parallel. You can also use `include` to add extra combinations or `exclude` to skip specific ones.

### Caching

Caching speeds up workflows by reusing data from previous runs. The `actions/cache` action restores a cache identified by a **key** (typically a hash of dependency lock files).

```yaml
- uses: actions/cache@v4
  with:
    path: ~/.npm
    key: npm-${{ hashFiles('package-lock.json') }}
    restore-keys: |
      npm-
```

Common caching patterns:

- **npm/yarn/pnpm** — cache `~/.npm`, `.yarn/cache`, or `node_modules`.
- **Docker** — cache Docker layers using `docker/build-push-action`'s built-in cache.
- **Next.js** — cache `.next/cache` for faster builds.
- **Python** — cache `~/.cache/pip` or the virtual environment.

### Self-Hosted Runners

**Self-hosted runners** are machines you manage that run GitHub Actions workflows. Use them when:

- You need access to internal network resources (private databases, on-premise services).
- You require specific hardware (GPUs, custom CPU architectures).
- You want to avoid GitHub-hosted runner minute limits.

```yaml
jobs:
  deploy:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v4
      - run: ./deploy.sh
```

Register a self-hosted runner from your repository's **Settings > Actions > Runners** page.

### Environment Secrets

**Environment secrets** and **environment protection rules** allow you to gate deployments behind approvals and restrict environment-specific secrets.

```yaml
jobs:
  deploy-production:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - run: ./deploy.sh
        env:
          DATABASE_URL: ${{ secrets.PROD_DATABASE_URL }}
          AWS_ACCESS_KEY_ID: ${{ secrets.PROD_AWS_ACCESS_KEY }}
```

Configure an environment in **Settings > Environments**:

- **Required reviewers** — specify GitHub users/teams who must approve before the job runs.
- **Wait timer** — add a mandatory delay (e.g., 5 minutes) before deployment.
- **Deployment branches** — restrict which branches can deploy to this environment.

### Actions Marketplace

The **Actions Marketplace** at [github.com/marketplace?type=actions](https://github.com/marketplace?type=actions) contains thousands of community-built and official actions. Popular ones used in the textbook:

- `actions/checkout` — check out repository code.
- `actions/setup-node` / `setup-python` / `setup-java` — install language runtimes.
- `actions/cache` — cache dependencies.
- `docker/login-action` — authenticate with Docker registries.
- `aws-actions/configure-aws-credentials` — configure AWS CLI credentials.
- `azure/webapps-deploy` — deploy to Azure App Service.

You can also create **composite actions** (reusable step groups) or **Docker actions** for complex logic.

## Basic usage example with code

### 1. CI workflow — lint, test, build

```yaml
# .github/workflows/ci.yml
name: CI
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint

  test:
    runs-on: ubuntu-latest
    needs: lint
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgres://postgres:test@localhost:5432/postgres
      - run: npm test
        env:
          DATABASE_URL: postgres://postgres:test@localhost:5432/postgres

  build:
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: build-output
          path: .next
```

### 2. Matrix test workflow

```yaml
# .github/workflows/matrix-tests.yml
name: Matrix Tests
on: pull_request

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
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
```

### 3. Docker build and push workflow

```yaml
# .github/workflows/docker.yml
name: Docker Build & Push
on:
  push:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    steps:
      - uses: actions/checkout@v4

      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - uses: docker/setup-buildx-action@v3

      - uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:latest
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

### 4. Deployment workflow with environment approval

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production
on:
  workflow_run:
    workflows: [CI]
    branches: [main]
    types: [completed]

jobs:
  deploy:
    runs-on: ubuntu-latest
    if: ${{ github.event.workflow_run.conclusion == 'success' }}
    environment:
      name: production
      url: https://myapp.example.com
    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Deploy to ECS
        run: |
          aws ecs update-service \
            --cluster my-cluster \
            --service my-service \
            --force-new-deployment
```

### 5. Scheduled workflow (cron)

```yaml
# .github/workflows/cleanup.yml
name: Nightly Cleanup
on:
  schedule:
    - cron: "0 3 * * *"  # Every day at 3 AM UTC

jobs:
  cleanup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: ./scripts/cleanup-old-artifacts.sh
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### 6. Manual workflow dispatch

```yaml
# .github/workflows/manual.yml
name: Manual Database Migration
on:
  workflow_dispatch:
    inputs:
      environment:
        description: "Target environment"
        required: true
        default: staging
        type: choice
        options:
          - staging
          - production

jobs:
  migrate:
    runs-on: ubuntu-latest
    environment: ${{ inputs.environment }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets[format('{0}_DATABASE_URL', inputs.environment)] }}
```

### 7. Reusable workflow

```yaml
# .github/workflows/reusable-test.yml
name: Reusable Test Workflow
on:
  workflow_call:
    inputs:
      node-version:
        required: true
        type: string

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ inputs.node-version }}
      - run: npm ci
      - run: npm test
```

```yaml
# .github/workflows/ci.yml — uses the reusable workflow
name: CI
on: push

jobs:
  test-node-20:
    uses: ./.github/workflows/reusable-test.yml
    with:
      node-version: "20"

  test-node-22:
    uses: ./.github/workflows/reusable-test.yml
    with:
      node-version: "22"
```

## Related tools mentioned in the textbook

- **Docker** — GitHub Actions commonly builds and pushes Docker images. The textbook's Chapter 7 workflows use `docker/build-push-action` to create production images and push them to GitHub Container Registry.
- **GitHub Container Registry (GHCR)** — The Docker image registry integrated with GitHub. Chapter 8's deployment pipelines pull images from GHCR.
- **Terraform** — GitHub Actions runs Terraform commands for infrastructure provisioning in Chapter 8. The `hashicorp/setup-terraform` action configures the Terraform CLI.
- **Kubernetes** — Deployment workflows in Chapter 7 can apply Kubernetes manifests or run Helm upgrades via GitHub Actions, using `kubectl` and `helm` commands in workflow steps.
- **ArgoCD** — While ArgoCD provides GitOps-based deployment, GitHub Actions is used to trigger ArgoCD syncs or update image tags in the GitOps repository.
- **OpenID Connect (OIDC)** — GitHub Actions supports OIDC-based authentication to cloud providers (AWS, Azure, GCP), eliminating the need to store long-lived cloud credentials as secrets. The textbook demonstrates OIDC with AWS in Chapter 7's deployment workflows.
