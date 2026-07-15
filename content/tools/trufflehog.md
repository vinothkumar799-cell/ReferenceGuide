---
title: TruffleHog
category: Security
difficulty: Intermediate
---

## What it is

TruffleHog is an open-source secrets detection tool that scans code repositories, Git histories, filesystems, S3 buckets, and more for accidentally committed secrets — API keys, database passwords, private keys, access tokens, and other sensitive strings.

What makes TruffleHog different from earlier secret scanners (like `git-secrets` or `repo-supervisor`) is its use of **entropy analysis** combined with **regex patterns** and **machine learning**. It doesn't just look for known patterns like `-----BEGIN RSA PRIVATE KEY-----`; it also flags strings with high Shannon entropy — strings that appear random and are likely to be tokens or passwords — even if they follow no known format.

TruffleHog scans:

- **Git history** — every commit, branch, and tag, including deleted commits (the reflog).
- **Filesystems** — recursive directory scans with file-type filtering.
- **S3 buckets** — direct integration with AWS S3 for scanning bucket contents.
- **GitHub repos** — scan all repositories in an organization, including private repos.
- **Docker images** — scan image layers for embedded secrets.
- **CircleCI / Travis / Jenkins** — scan CI pipeline configurations for injected secrets.

It supports both **regex-based custom detectors** and **built-in detectors** for over 700 credential formats (AWS keys, GitHub tokens, Slack webhooks, etc.).

## Why it's used in the textbook

TruffleHog is introduced in **Chapter 10** (Security Hardening) as a critical preventative control in the software development lifecycle.

The textbook uses TruffleHog to:

- **Prevent credential leaks in CI** — block any PR or push that contains a secret before it reaches the repository.
- **Scan existing repositories for historical leaks** — many organisations have years of Git history that may contain credentials in old commits or comments.
- **Demonstrate pre-commit hooks** — catch secrets before they are even committed, using TruffleHog as a `pre-commit` hook.
- **Teach entropy-based detection** — explain how high-entropy string detection works and why it catches secrets that regex alone misses.
- **Integrate with incident response** — when a secret is detected, the textbook covers automated rotation (revoke the key via API, issue a new one, notify the team).

## Key concepts explained simply

### Secrets Detection

A "secret" is any piece of sensitive information that, if exposed, grants unauthorised access: API keys, database connection strings, OAuth tokens, SSH private keys, SMTP passwords, cloud provider credentials.

TruffleHog categorises secrets by **detector**. Each detector is tuned for a specific credential format:

```
Detector: AWS Access Key
Regex:    (?i)AKIA[0-9A-Z]{16}
Example:  AKIAIOSFODNN7EXAMPLE
Severity: Critical

Detector: Slack Webhook
Regex:    https://hooks\.slack\.com/services/T[0-9A-Z]+/B[0-9A-Z]+/[a-zA-Z0-9]+
Example:  https://hooks.slack.com/services/T00/B00/xxxxxxxx
Severity: High
```

When a match is found, TruffleHog emits a result with the detector name, verified status, and the file/line location.

### Pre-Commit Hooks

A pre-commit hook runs before `git commit` is finalised. If the hook exits with a non-zero status, the commit is aborted. TruffleHog can be installed as a pre-commit hook to prevent secrets from ever entering the Git history.

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.5.0
    hooks:
      - id: detect-private-key

  - repo: https://github.com/trufflesecurity/trufflehog
    rev: v3.63.0
    hooks:
      - id: trufflehog
        args:
          - --fail
          - --no-update
          - --only-verified
```

The `--only-verified` flag is important: TruffleHog can **verify** many types of credentials by making a lightweight API call (e.g., checking if an AWS key is still active). Only verified secrets cause the commit to fail, reducing false positives.

### High-Entropy Detection

Shannon entropy measures how unpredictable a string is. A string like `my-password` has low entropy (common characters, recognisable pattern). A string like `b8a7f3c9e12d45f6` has high entropy (seems random).

TruffleHog uses a configurable entropy threshold:

```bash
# Default entropy ranges
trufflehog filesystem ./repo --results=entropy --config entropy-config.json
```

Typical thresholds are 4.5 for base64 strings and 3.0 for hexadecimal strings. Strings crossing these thresholds are flagged even if they don't match a known pattern.

The limitation of entropy scanning is false positives — long commit hashes (e.g., Git SHAs), UUIDs, or random-looking but harmless strings can trigger alerts. This is why TruffleHog pairs entropy with regex and verification.

### Custom Detectors

You can write custom detectors in plain YAML to match organisation-specific credential formats (e.g., internal service tokens, company-specific API keys):

```yaml
# .trufflehog-custom-detectors.yaml
detectors:
  - name: MyCompany API Key
    description: Detects MyCompany internal API tokens
    regex:
      pattern: 'mc_[a-zA-Z0-9]{32}'
      flags:
        - case-insensitive
    keywords:
      - mc_
      - "MyCompany"
    severity: high
```

Place the file in the repository root or pass it explicitly:

```bash
trufflehog filesystem ./repo --custom-detectors .trufflehog-custom-detectors.yaml
```

### Verification

Many secret formats can be **verified** by TruffleHog. For example, if TruffleHog finds a string matching the AWS Access Key pattern, it can attempt to call the AWS STS `GetCallerIdentity` API. If the call succeeds, the key is live and the finding is confirmed.

```bash
# Scan and attempt to verify every match
trufflehog git https://github.com/org/repo --only-verified
```

Verification dramatically reduces false positives. The trade-off is time (API calls add latency) and network access (CI runners need outbound connectivity).

### Git History Scanning

TruffleHog can scan the full Git history, including deleted commits and old branches. This is critical because secret rotation is only effective if the secret was never exposed in Git history (attackers scan old commits).

```bash
# Scan all branches and tags, including deleted history
trufflehog git file:///path/to/repo --include-detectors="all" --since-commit HEAD~100
```

The `--since-commit` flag limits the scan to recent commits for speed. Omit it to scan the entire history.

## Basic usage example with code

### 1. Install TruffleHog

```bash
# Using Docker (recommended for portability)
docker pull trufflesecurity/trufflehog:latest

# Using pip
pip install trufflehog

# Using Homebrew
brew install trufflehog

# Verify
trufflehog --version
```

### 2. Scan a local filesystem

```bash
trufflehog filesystem ./my-project --results=verified
```

This scans every file in `./my-project` recursively. The `--results=verified` flag filters output to only verified secrets.

### 3. Scan a Git repository (full history)

```bash
# Local repo
trufflehog git file:///path/to/repo --json > secrets.json

# Remote repo
trufflehog git https://github.com/octocat/hello-world --fail
```

The `--fail` flag causes TruffleHog to exit with code 183 (or similar) when secrets are found, making it useful for CI gates.

### 4. Scan GitHub organization repos

```bash
trufflehog github --org=my-org \
    --token=$GH_TOKEN \
    --repo=https://github.com/my-org \
    --results=verified \
    --concurrency=5
```

### 5. CI integration — GitHub Actions

```yaml
# .github/workflows/trufflehog-scan.yml
name: TruffleHog Secrets Scan

on:
  push:
    branches: [main]
  pull_request:

jobs:
  secrets-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Fetch all history for full scan

      - name: TruffleHog Scan
        uses: trufflesecurity/trufflehog@main
        with:
          path: ./
          base: ${{ github.event.repository.default_branch }}
          head: HEAD
          extra_args: --only-verified --fail
```

### 6. Pre-commit hook configuration

Install `pre-commit` and add the hook:

```bash
pip install pre-commit
pre-commit install

# Create .pre-commit-config.yaml
cat > .pre-commit-config.yaml << 'EOF'
repos:
  - repo: https://github.com/trufflesecurity/trufflehog
    rev: v3.63.0
    hooks:
      - id: trufflehog
        args:
          - --fail
          - --no-update
          - --only-verified
EOF
```

Now every commit runs the TruffleHog scanner and blocks the commit if a verified secret is found.

### 7. Custom detector for internal tokens

```yaml
# .trufflehog-custom-detectors.yaml
detectors:
  - name: AcmeCorp API Token
    description: Internal AcmeCorp service token
    regex:
      pattern: 'ac_[A-Za-z0-9_-]{40}'
    keywords:
      - ac_
      - acmecorp
    severity: critical

  - name: AcmeCorp Internal URL with Credentials
    description: Detects internal URLs containing basic auth credentials
    regex:
      pattern: 'https?://[^:]+:[^@]+@internal\.acmecorp\.com'
    severity: high
```

Run the custom detectors alongside built-in ones:

```bash
trufflehog filesystem ./repo --custom-detectors .trufflehog-custom-detectors.yaml --only-verified
```

### 8. Responding to a detected secret

When a secret is found, the immediate steps are:

1. **Verify** the finding (check if the credential is still active).
2. **Revoke** the credential immediately (via the provider's API or admin console).
3. **Rotate** — issue a new credential and update the configuration.
4. **Remove** the secret from Git history using `git-filter-repo` or `BFG Repo-Cleaner`.
5. **Audit** — determine how long the secret was exposed and whether it was accessed.

```bash
# Remove a file containing a secret from Git history
pip install git-filter-repo
git filter-repo --path config/secrets.json --invert-paths

# Force push the cleaned history
git push origin --force --all
```

### 9. Useful TruffleHog commands

```bash
trufflehog filesystem ./path           # Scan filesystem
trufflehog git file:///repo            # Scan Git repo
trufflehog github --org=org            # Scan GitHub org
trufflehog s3 --bucket=my-bucket       # Scan S3 bucket
trufflehog docker my-image:latest      # Scan Docker image
trufflehog --help                      # Full command reference
```

## Related tools mentioned in the textbook

- **CodeQL** — SAST analysis. CodeQL catches vulnerabilities in application logic; TruffleHog catches credentials that should never be in the codebase in the first place.
- **Snyk / Trivy** — Dependency and container scanning. TruffleHog complements them by scanning the same targets for embedded secrets, not just CVEs.
- **Docker** — Container images scanned by TruffleHog for secrets embedded during the build. Combined with Trivy's CVE scan, a container image is checked for both known vulnerabilities and leaked credentials.
- **GitHub Secret Scanning** — GitHub's built-in secret scanning for public repos. TruffleHog extends this to private repos, self-hosted Git servers, and non-Git targets (filesystems, S3, CI pipelines).
- **Pre-commit** — The framework used to install TruffleHog as a pre-commit hook. Covered in Chapter 7 alongside other quality-gate automation.
