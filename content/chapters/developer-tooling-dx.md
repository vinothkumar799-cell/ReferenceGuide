---
title: Developer Tooling & DX
subtitle: Monorepos, Linting, Commits, and Automation
description: Professionalize your development workflow. Set up a monorepo with Turborepo, enforce code quality with ESLint and Prettier, automate formatting with pre-commit hooks, adopt Conventional Commits, and generate changelogs with semantic release.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-7 completed
  - GitHub repository set up
  - Node.js 18+ installed
learningObjectives:
  - Configure a Turborepo monorepo with shared configs
  - Set up ESLint + Prettier with project-wide consistency
  - Install husky + lint-staged for pre-commit hooks
  - Adopt Conventional Commits and enforce with commitlint
  - Automate changelog and versioning with semantic-release
  - Create custom code generators with Plop
keyConcepts:
  - Monorepo Architecture (Turborepo)
  - ESLint Shareable Configs
  - Prettier Format Automation
  - Pre-commit Hooks (husky + lint-staged)
  - Conventional Commits
  - Semantic Versioning & Changelog
  - Code Generation (Plop / Hygen)
  - Environment Management (dotenv)
---

# Chapter 18: Developer Tooling & DX

## Monorepos, Linting, Commits, and Automation

---

### Learning Objectives

By the end of this chapter, you will be able to:
- Configure a Turborepo monorepo with shared configs
- Set up ESLint + Prettier with project-wide consistency
- Install husky + lint-staged for pre-commit hooks
- Adopt Conventional Commits and enforce with commitlint
- Automate changelog and versioning with semantic-release
- Create custom code generators with Plop

---

### Time Estimate: 2-3 hours

### Prerequisites
- Chapters 1-7 completed
- A GitHub repository set up
- Node.js 18+ installed

---

## 15.1 Why Developer Tooling Matters

Developer Experience (DX) is the equivalent of User Experience for the people who write the code. Good tooling:

- **Prevents bugs** before they reach production
- **Reduces cognitive load** by automating decisions
- **Enforces consistency** across a team
- **Speeds up onboarding** for new contributors
- **Automates tedious tasks** so you focus on logic

### The DX Stack

```
┌─────────────────────────────────────────────┐
│         Semantic Release / Changelog           │
├─────────────────────────────────────────────┤
│            Commitlint + Husky                  │
├─────────────────────────────────────────────┤
│          ESLint + Prettier + lint-staged       │
├─────────────────────────────────────────────┤
│        Turborepo (Monorepo Orchestration)      │
├─────────────────────────────────────────────┤
│            TypeScript Strict Mode              │
└─────────────────────────────────────────────┘
```

Each layer catches issues earlier in the development cycle.

---

## 15.2 Monorepo with Turborepo

A monorepo places multiple packages (apps, configs, libraries) in a single repository. Turborepo optimizes the build pipeline with caching and parallelism.

### Why Monorepo?

| Polyrepo | Monorepo |
|----------|----------|
| Duplicate tooling configs | Shared ESLint, TypeScript, Prettier configs |
| Cross-repo refactoring is painful | Rename across packages in one commit |
| CI runs everything | Turborepo only runs affected packages |
| Versioning chaos | Single version or coordinated releases |
| Context switching between repos | Everything in one place |

### AI Agent Context Demarcation
AI agents perform best when working inside a Turborepo monorepo. In a massive project, feeding an entire codebase into an agent's context window leads to:
1. **Context Pollution**: The agent gets confused by unrelated files and imports.
2. **High Token Costs**: Reading thousands of lines of unrelated code is expensive.
3. **Hallucination**: The agent mixes patterns from different frameworks.

A monorepo resolves this by establishing clear boundaries. You can supply the agent with a specific folder scope (e.g. `packages/shared` or `apps/web`), ensuring it writes code with exact imports and localized context, while still allowing single-commit changes across the entire platform.

### Project Structure

```
my-monorepo/
├── apps/
│   ├── web/              # Next.js frontend
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── api/              # FastAPI or Node.js backend
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   ├── shared/           # Shared types and utilities
│   │   ├── src/
│   │   └── package.json
│   ├── eslint-config/    # Shared ESLint config
│   │   └── index.js
│   └── tsconfig/         # Shared TypeScript configs
│       └── base.json
├── package.json          # Root workspace config
├── turbo.json            # Turborepo pipeline
└── .npmrc
```

### Root package.json

```json
{
  "name": "my-monorepo",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "test": "turbo test",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "prettier": "^3.0.0"
  }
}
```

### turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": [".env", "tsconfig.json"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"],
      "cache": true
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {},
    "test": {
      "dependsOn": ["build"],
      "outputs": []
    },
    "typecheck": {
      "dependsOn": ["^build"]
    }
  }
}
```

Key Turborepo features:
- **Caching**: Build outputs are cached. Unchanged packages skip rebuilds.
- **Parallelism**: Run tasks across packages simultaneously.
- **Dependency graph**: `dependsOn: ["^build"]` means "build dependencies first."
- **Remote caching**: Share cache across CI and team members.

### Converting Your Project

If your project currently has a single `package.json`, move the app code to `apps/web/` and extract shared utilities to `packages/shared/`.

### Prompting Your AI Agent

```
I have an existing Next.js project at [path]. Convert it to a Turborepo monorepo with:

1. apps/web/ — the existing Next.js app
2. apps/api/ — a new Node.js backend (Fastify or Express)
3. packages/shared/ — shared TypeScript types and Zod schemas
4. packages/eslint-config/ — shared ESLint configuration
5. turbo.json — pipeline with build, dev, lint, test tasks

Generate all the package.json files, tsconfig files, and turbo.json.
```

---

## 15.3 ESLint + Prettier Consistency

Code formatting is not subjective. Enforce one standard across the project.

### ESLint: Code Quality Rules

ESLint catches logic errors, security issues, and style violations before runtime.

**Shared config** (`packages/eslint-config/index.js`):

```javascript
module.exports = {
  extends: [
    'next/core-web-vitals',
    'plugin:@typescript-eslint/strict-type-checked',
    'plugin:@typescript-eslint/stylistic-type-checked',
    'prettier', // Must be last — disables ESLint rules that conflict with Prettier
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: true,
    tsconfigRootDir: __dirname,
  },
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/await-thenable': 'error',
    '@typescript-eslint/no-misused-promises': 'error',
    '@typescript-eslint/prefer-nullish-coalescing': 'error',
    '@typescript-eslint/prefer-optional-chain': 'error',
    '@typescript-eslint/consistent-type-imports': [
      'error',
      { prefer: 'type-imports' },
    ],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'prefer-const': 'error',
    'no-var': 'error',
    'eqeqeq': ['error', 'always'],
  },
};
```

### Prettier: Code Formatting

Prettier eliminates formatting debates. One `.prettierrc` for the entire project.

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### VSCode Settings (Project-Level)

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "eslint.workingDirectories": [
    { "pattern": "apps/*/" },
    { "pattern": "packages/*/" }
  ]
}
```

### Prompting Your AI Agent

```
Set up ESLint and Prettier for my project. Generate:

1. A shared ESLint config package at packages/eslint-config/
2. A .prettierrc at the root
3. The necessary devDependencies for each app package
4. A .vscode/settings.json for auto-format on save
5. npm scripts: "lint", "format", "format:check"

The project uses TypeScript, Next.js 14, and Tailwind CSS.
I want strict type checking and consistent-type-imports enabled.
```

---

## 15.4 Pre-Commit Hooks with Husky

Pre-commit hooks run checks before every commit, preventing bad code from entering the repository.

### Installation

```bash
npx husky init
```

This creates a `.husky/` directory with a pre-commit hook file.

### Setting Up lint-staged

`lint-staged` runs linters only on staged files (not the entire project), making checks fast.

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"],
    "*.prisma": ["prettier --write"]
  }
}
```

### The Pre-Commit Hook

`.husky/pre-commit`:

```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged
```

### Adding Commit Message Validation

`.husky/commit-msg`:

```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx --no -- commitlint --edit "$1"
```

### Prompting Your AI Agent

```
Set up pre-commit hooks for my project. Generate:

1. Install husky and initialize it
2. Configure lint-staged in package.json to run:
   - ESLint --fix on .ts/.tsx files
   - Prettier --write on .ts/.tsx/.json/.css/.md files
3. Create the pre-commit hook that runs lint-staged
4. Create the commit-msg hook that runs commitlint

Include all shell commands needed.
```

---

## 15.5 Conventional Commits

Conventional Commits provide a standardized format for commit messages, enabling automated changelog generation and semantic versioning.

### The Format

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

### Types

| Type | Release | Meaning |
|------|---------|---------|
| `feat` | Minor | A new feature |
| `fix` | Patch | A bug fix |
| `BREAKING CHANGE` | Major | Incompatible API change |
| `docs` | No release | Documentation only |
| `style` | No release | Formatting, whitespace |
| `refactor` | No release | Code change with no behavior change |
| `perf` | No release | Performance improvement |
| `test` | No release | Adding or fixing tests |
| `chore` | No release | Build process, deps, tooling |
| `ci` | No release | CI configuration |

### Examples

```
feat(auth): add Google OAuth login
fix(api): handle null user in profile endpoint
BREAKING CHANGE: migrate from JWT to session-based auth
docs(readme): update installation instructions
refactor(shared): extract validation logic into shared package
perf(db): add index on user email column
```

### Enforcing with commitlint

Install and configure:

```bash
npm install --save-dev @commitlint/cli @commitlint/config-conventional
```

`.commitlintrc.json`:

```json
{
  "extends": ["@commitlint/config-conventional"],
  "rules": {
    "scope-enum": [2, "always", ["api", "web", "shared", "deps", "config"]],
    "scope-empty": [2, "never"]
  }
}
```

### Prompting Your AI Agent

```
I need to adopt Conventional Commits. Generate:

1. A .commitlintrc.json that extends @commitlint/config-conventional
2. Scopes for my project: api, web, shared, config, deps
3. Install commands for commitlint CLI and config
4. A short CONTRIBUTING.md section explaining the commit format with examples
```

---

## 15.6 Semantic Release & Changelog

`semantic-release` automates the entire release process: version bump, changelog generation, git tag, and npm/GitHub release.

### Release Workflow

```
Conventional Commit ──► semantic-release ──► Analyze commits
                                                     │
                        ┌────────────────────────────┤
                        ▼                            ▼
                   Determine next                Generate
                   version (major/                changelog
                   minor/patch)                      │
                        │                            │
                        ▼                            ▼
                   Update                   Create GitHub
                   package.json             release + tag
```

### Installation

```bash
npm install --save-dev semantic-release @semantic-release/commit-analyzer @semantic-release/release-notes-generator @semantic-release/changelog @semantic-release/github @semantic-release/npm
```

### Configuration

`release.config.js`:

```javascript
module.exports = {
  branches: ['main'],
  plugins: [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    '@semantic-release/changelog',
    '@semantic-release/npm',
    '@semantic-release/github',
  ],
};
```

### GitHub Actions Workflow

`.github/workflows/release.yml`:

```yaml
name: Release
on:
  push:
    branches: [main]

permissions:
  contents: write
  issues: write
  pull-requests: write

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - run: npx semantic-release
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Prompting Your AI Agent

```
Set up semantic-release for my project. Generate:

1. release.config.js with conventional commits analyzer
2. GitHub Actions workflow that runs semantic-release on pushes to main
3. Ensure the workflow has the right permissions for creating releases
4. Add a release badge to the README

The project uses GitHub (not npm publishing). I only need GitHub releases and changelog.
```

---

## 15.7 Code Generation with Plop

Code generators create boilerplate files consistently. Instead of copying and pasting, you run a generator.

### Installation

```bash
npm install --save-dev plop
```

### Example Generator: New Component

`plopfile.js`:

```javascript
module.exports = function (plop) {
  plop.setGenerator('component', {
    description: 'Create a new React component',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'Component name (PascalCase):',
      },
      {
        type: 'confirm',
        name: 'includeTests',
        message: 'Include test file?',
        default: true,
      },
      {
        type: 'confirm',
        name: 'includeStory',
        message: 'Include Storybook story?',
        default: false,
      },
    ],
    actions: function (data) {
      const actions = [
        {
          type: 'add',
          path: 'src/components/{{pascalCase name}}/index.ts',
          templateFile: 'templates/component/index.ts.hbs',
        },
        {
          type: 'add',
          path: 'src/components/{{pascalCase name}}/{{pascalCase name}}.tsx',
          templateFile: 'templates/component/component.tsx.hbs',
        },
      ];

      if (data.includeTests) {
        actions.push({
          type: 'add',
          path: 'src/components/{{pascalCase name}}/{{pascalCase name}}.test.tsx',
          templateFile: 'templates/component/test.tsx.hbs',
        });
      }

      if (data.includeStory) {
        actions.push({
          type: 'add',
          path: 'src/components/{{pascalCase name}}/{{pascalCase name}}.stories.tsx',
          templateFile: 'templates/component/story.tsx.hbs',
        });
      }

      return actions;
    },
  });
};
```

### Example Template

`templates/component/component.tsx.hbs`:

```tsx
interface {{pascalCase name}}Props {
  children?: React.ReactNode;
}

export function {{pascalCase name}}({ children }: {{pascalCase name}}Props) {
  return (
    <div>
      {children}
    </div>
  );
}
```

### Running the Generator

```bash
npx plop component
# Prompts: Component name? → Button
# Prompts: Include tests? → Yes
# Creates:
#   src/components/Button/index.ts
#   src/components/Button/Button.tsx
#   src/components/Button/Button.test.tsx
```

### Prompting Your AI Agent

```
Create a Plop generator for my project. I need generators for:

1. Component: creates a React component with .tsx, index.ts, test.tsx, stories.tsx
2. API route: creates a Next.js API route with handler and tests
3. Page: creates a Next.js page with the App Router convention

Generate the plopfile.js and all handlebars templates.
```

---

## 15.8 Environment Management

Managing environment variables across multiple environments and services.

### The .env Convention

| File | Purpose | Should Be Committed? |
|------|---------|---------------------|
| `.env` | Default values (development) | Yes, with safe defaults |
| `.env.local` | Local overrides | No |
| `.env.development` | Dev environment | No |
| `.env.production` | Production secrets | No (use secrets manager) |

### Validation at Startup

```typescript
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  OPENAI_API_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
```

### Monorepo .env Strategy

In a monorepo, each app gets its own `.env` file at `apps/web/.env` and `apps/api/.env`. Shared variables (like `DATABASE_URL`) go at the root `.env` and are loaded via `dotenv-cli`:

```bash
npm install --save-dev dotenv-cli
```

```json
{
  "scripts": {
    "dev:api": "dotenv -e ../../.env -- node apps/api/dist/index.js"
  }
}
```

### Prompting Your AI Agent

```
Set up environment variable management for my monorepo. Generate:

1. A .env.example file with all required variables (no secrets)
2. A Zod validation schema for environment variables
3. A startup check that validates env vars and exits with clear error messages
4. A dotenv-cli setup for monorepo env loading

The project uses: PostgreSQL, Redis, OpenAI, Resend (email), and NextAuth.
```

---

## 15.9 Chapter Verification

Run these checks to verify you've completed the chapter:

```bash
# Check 1: Turborepo configured
test -f turbo.json && echo "Turborepo configured"

# Check 2: ESLint + Prettier work
npm run format:check
npm run lint

# Check 3: Husky hooks installed
test -f .husky/pre-commit && echo "Pre-commit hook exists"
test -f .husky/commit-msg && echo "Commit-msg hook exists"

# Check 4: Conventional Commits enforced
echo "feat(api): test commit message" | npx commitlint

# Check 5: Code generator works
npx plop --help 2>/dev/null && echo "Plop installed"
```

---

## Summary

Professional developer tooling makes you faster and more reliable:

- **Turborepo**: Parallel builds, caching, monorepo orchestration
- **ESLint + Prettier**: Automated code quality and formatting
- **Husky + lint-staged**: Prevent bad code from reaching the repo
- **Conventional Commits**: Structured history that enables automation
- **Semantic Release**: Automatic versioning, changelog, and releases
- **Plop**: Consistent code generation with zero copy-paste
- **Dotenv + Zod**: Type-safe, validated environment configuration

These tools eliminate decision fatigue and catch errors early, letting you focus on building features.
