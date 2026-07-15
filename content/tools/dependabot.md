---
title: Dependabot
category: Security
difficulty: Beginner
---

## What it is

Dependabot is GitHub's automated dependency management tool. It continuously monitors your project's dependencies — npm, pip, Maven, NuGet, Go modules, Docker images, and more — and opens pull requests to update them when new versions are released, especially when those versions contain security fixes.

Dependabot serves two complementary functions:

- **Dependabot alerts** — When GitHub's advisory database (powered by the GitHub Security Advisory and the National Vulnerability Database) identifies a CVE affecting a dependency in your repository, Dependabot raises a security alert in the repository's Security tab, showing the affected version range, severity score, and the fix version.
- **Dependabot updates** — Dependabot opens pull requests that upgrade the dependency to the patched version. These PRs include the changelog, release notes, and a confidence check showing whether existing tests pass with the new version.

Dependabot supports version pinning strategies — semantic versioning, major/minor/patch increments, and exact version targeting — so you can control how aggressively updates are proposed.

## Why it's used in the textbook

Dependabot is introduced in **Chapter 7** (Testing & Quality Gates) as an automated quality gate for supply-chain security, and revisited in **Chapter 10** (Security Hardening) as part of a layered defence-in-depth strategy.

The textbook uses Dependabot to:

- **Automate vulnerability patching** — developers no longer need to monitor mailing lists or advisory feeds manually. Dependabot surfaces the fix as a PR with a clear description.
- **Enforce minimal dependency lag** — regular version bumps reduce the blast radius of a zero-day in an outdated library by keeping the dependency tree current.
- **Demonstrate secure CI/CD** — Dependabot PRs trigger the normal CI pipeline (lint, test, build, scan), so every dependency update is verified before merge.
- **Teach supply-chain security** — the textbook uses Dependabot alerts as a gateway to discussing SBOMs, signing, and dependency graph analysis.
- **Integrate with branch protection** — Dependabot PRs must pass required checks before merging, enforcing that security updates don't break the build.

## Key concepts explained simply

### Security Alerts

When a new CVE is published that affects a dependency in your repository, GitHub's advisory database matches it against your dependency manifest files (`package.json`, `requirements.txt`, `go.mod`, etc.). Dependabot creates a security alert:

```
Severity: HIGH   (CVSS 8.1)
Package:   lodash  (npm)
Affected:  >=4.17.0 <4.17.21
Patched:   >=4.17.21
Introduced via: express → body-parser → lodash
```

Each alert includes the CVSS score, affected version range, the dependency path (in case it's a transitive dependency), and a link to the advisory with remediation steps.

### Dependency Graph

The dependency graph in GitHub is a live map of every direct and transitive dependency across all supported ecosystems. Dependabot uses this graph to determine which packages need updates and which repositories are affected by a new advisory.

The dependency graph is automatically enabled for all public repositories and can be enabled manually for private repositories. It also powers dependency review (see Related tools below).

### Version Strategy

Dependabot's `versioning-strategy` controls when and how version bumps are proposed:

| Strategy | Behaviour | When to use |
|----------|-----------|-------------|
| `auto` | Match the existing version strategy in the manifest | Recommended for most projects |
| `increase` | Bump the version in the manifest (`"lodash": "^4.17.20"` → `"lodash": "^4.17.21"`) | Maintains semver range |
| `increase-if-necessary` | Bump only if the existing range doesn't cover the new version | Minimal changes |
| `lockfile-only` | Update the lockfile without changing the manifest range | Hotfix patches only |
| `widen` | Widen the range instead of bumping (`^4.17.20` → `>=4.17.21`) — useful for libraries | Library authors |

### Auto-Merge Configuration

Dependabot can auto-merge its own PRs when base branch and target branch requirements are satisfied, reducing the manual overhead of reviewing every single dependency update.

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    auto-merge:
      enabled: true
      rules:
        - target: patch
          allowed-updates:
            - dependency-type: "production"
              update-type: "version-update:semver-patch"
```

Automerged PRs still require CI checks to pass. The `rules` block controls which updates qualify — typically only semver-patch updates for production dependencies.

### Private Registry Support

Dependabot can authenticate against private registries (npm private packages, GitHub Packages, Azure Artifacts, Artifactory, etc.) using repository secrets and token-based auth:

```yaml
version: 2
registries:
  npm-github:
    type: npm-registry
    url: https://npm.pkg.github.com
    token: ${{ secrets.MY_GITHUB_TOKEN }}
  artifactory:
    type: npm-registry
    url: https://artifactory.example.com/npm
    token: ${{ secrets.ARTIFACTORY_TOKEN }}

updates:
  - package-ecosystem: "npm"
    directory: "/"
    registries: ["*"]
    schedule:
      interval: "weekly"
```

Tokens are stored as GitHub Actions secrets or Dependabot secrets and are never exposed in logs.

### Ecosystem Support

| Ecosystem | File pattern | Detection |
|-----------|-------------|-----------|
| npm / yarn | `package.json` | Direct & transitive deps |
| pip | `requirements.txt`, `Pipfile`, `pyproject.toml` | Direct deps |
| Maven | `pom.xml` | Direct deps |
| Gradle | `build.gradle`, `build.gradle.kts` | Direct deps |
| NuGet | `.csproj`, `.vbproj`, `packages.config` | Direct deps |
| Go modules | `go.mod` | Direct deps |
| Docker | `Dockerfile` | Base image |
| Terraform | `.tf` (provider versions) | Provider versions |
| GitHub Actions | `action.yml`, workflow files | Action versions |

## Basic usage example with code

### 1. Enable Dependabot on a repository

Navigate to **Settings → Security → Code security and analysis** on your GitHub repository and enable:
- Dependency graph
- Dependabot alerts
- Dependabot security updates

### 2. Create the configuration file

```yaml
# .github/dependabot.yml
version: 2
updates:
  # npm dependencies
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "09:00"
      timezone: "America/New_York"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
      - "automated"
    reviewers:
      - "team-security"
    versioning-strategy: increase
    ignore:
      - dependency-name: "express"
        versions: [">=5.x"]

  # Docker images
  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "monthly"
    ignore:
      - dependency-name: "node"
        versions: [">=21.x"]
```

### 3. Respond to a Dependabot alert

When an alert fires, review the vulnerable dependency path:

```
Alert:  CVE-2024-XXXX   CRITICAL  9.8
Package: axios  (npm)
Current: 1.6.0
Fixed:   1.7.2
Path:    your-app → axios
```

Click **Create Dependabot security update** — this opens a PR that bumps `axios` from `1.6.0` to `1.7.2` and updates `package-lock.json`.

### 4. Review and merge a Dependabot PR

A typical Dependabot PR includes:

```
# Title
chore(deps): bump axios from 1.6.0 to 1.7.2

# Description
Bumps [axios](https://github.com/axios/axios) from 1.6.0 to 1.7.2.
- [Release notes](https://github.com/axios/axios/releases)
- [Changelog](https://github.com/axios/axios/blob/main/CHANGELOG.md)
- [Commits](https://github.com/axios/axios/compare/v1.6.0...v1.7.2)

---
updated-dependencies:
- dependency-name: axios
  dependency-type: direct:production
  update-type: version-update:semver-patch
...
```

The PR triggers the normal CI pipeline. If all checks pass and branch protection allows it, the PR can be merged automatically or manually.

### 5. Handle conflicting dependencies

Sometimes Dependabot cannot resolve the dependency tree with the suggested update. In that case, you need to intervene:

```bash
# Manually update the problematic dependency
npm install axios@1.7.2

# If that causes conflicts, check the upgrade path
npm ls axios

# Update all outdated dependencies in one pass
npx npm-check-updates -u
npm install
```

### 6. Disable updates for specific dependencies

```yaml
# .github/dependabot.yml
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    ignore:
      - dependency-name: "left-pad"
      - dependency-name: "some-internal-package"
        versions: [">=2.0.0"]
```

Use `ignore` sparingly — only for dependencies you deliberately freeze (breaking changes you're not ready for, internal packages versioned separately).

### 7. Group related updates

Group multiple dependency updates into a single PR to reduce noise:

```yaml
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    groups:
      eslint:
        patterns:
          - "eslint"
          - "@eslint/*"
          - "eslint-*"
      testing:
        patterns:
          - "vitest"
          - "@testing-library/*"
      react:
        patterns:
          - "react"
          - "react-dom"
          - "@types/react"
        update-types:
          - "minor"
          - "patch"
```

## Related tools mentioned in the textbook

- **CodeQL** — Automated SAST scanning that finds unknown vulnerabilities in application code. Dependabot handles known-vulnerability dependencies; CodeQL handles your own code.
- **Snyk / Trivy** — Container and dependency vulnerability scanners that complement Dependabot by scanning container images and IaC files for CVEs Dependabot doesn't cover.
- **GitHub Dependency Review** — A GitHub Actions action that checks new PRs for vulnerable dependencies introduced by the diff. Works alongside Dependabot to prevent new vulnerabilities from entering the dependency tree.
- **GitHub Code Scanning** — Displays CodeQL results as PR annotations. Dependabot PRs are themselves scanned by CodeQL, creating a virtuous cycle: Dependabot updates → CodeQL scans → Security alert if the new version introduces a different vulnerability.
- **TruffleHog** — Secrets detection tool. Dependabot might bump a dependency that changes an API surface; TruffleHog ensures no secrets were accidentally committed in the update.
