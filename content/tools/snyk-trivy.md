---
title: Snyk / Trivy
category: Security
difficulty: Intermediate
---

## What it is

Snyk and Trivy are vulnerability scanning tools focused on **dependencies** and **container images**. While both overlap with Dependabot in the dependency-scanning space, they extend far deeper into the software supply chain:

- **Snyk** is a commercial developer security platform (with a generous free tier) that scans dependencies, container images, Infrastructure as Code (IaC), and open-source licenses. It provides a unified dashboard, fix-pull-request creation, and policy-based gate enforcement.
- **Trivy** (by Aqua Security) is an open-source, fast, and comprehensive scanner for containers, filesystems, Git repos, Kubernetes, and IaC templates. It is designed for CI/CD pipelines where speed and simplicity matter.

The textbook covers them together because they occupy the same niche in the security toolchain and are often evaluated as alternatives or complements. Snyk excels at developer workflow integration and policy management; Trivy excels at speed, offline scanning, and depth of CVE coverage.

### Vulnerability databases they reference:

| Database | Covers |
|----------|--------|
| NVD (National Vulnerability Database) | All public CVEs |
| GitHub Advisory Database | Curated advisories with fix versions |
| OSV (Open Source Vulnerabilities) | Google-backed, ecosystem-specific |
| Red Hat / Ubuntu / Debian | Linux distro-specific advisories |
| Aqua Security's own database | Container-specific vulnerabilities |

## Why it's used in the textbook

Both tools are introduced in **Chapter 10** (Security Hardening) as essential components of a secure software supply chain.

The textbook uses Snyk / Trivy to:

- **Scan container images at build time** — every CI build produces an image; Trivy scans it for OS-level CVEs (Alpine, Ubuntu, Debian) and language-level CVEs before the image is pushed to the registry.
- **Scan Infrastructure as Code** — Snyk and Trivy detect misconfigurations in Terraform and Kubernetes YAML (e.g., privileged containers, public S3 buckets, missing encryption).
- **Enforce policy gates in CI** — fail the build if critical or high-severity vulnerabilities are found above a configurable threshold.
- **Generate SBOM (Software Bill of Materials)** — both tools can output CycloneDX or SPDX SBOMs, which the textbook uses to discuss supply-chain transparency.
- **Compare open-source vs. commercial approaches** — Trivy (open-source, fast, offline-friendly) vs. Snyk (commercial, rich policy engine, developer dashboard).

## Key concepts explained simply

### Vulnerability Scanning

Both tools maintain a local cache of advisory databases and compare every package (or layer) in the scan target against known vulnerabilities. Each finding includes:

```
Package:    libssl3 (debian:12)
Installed:  3.0.9
Fixed in:   3.0.11
Severity:   HIGH (CVSS 7.5)
CVE:        CVE-2024-XXXX
Title:      OpenSSL: remote denial of service via crafted certificate
Status:     fixable
```

The severity is derived from the CVSS score (0–10) and can be used to decide whether to block a deployment.

### Container Image Scanning

A Docker image is made of layers. Each layer may introduce OS packages (installed via `apt`, `apk`, `yum`) or language packages (`npm`, `pip`, `gem`). Trivy decompresses each layer, enumerates all installed packages, and checks them against CVE databases.

```bash
trivy image node:20-alpine
```

For Snyk:

```bash
snyk container test node:20-alpine --json
```

Both can also scan images from registries (Docker Hub, GHCR, ECR, GCR, ACR) without pulling them locally by using the registry API.

### IaC Scanning (Terraform & Kubernetes)

Snyk and Trivy parse IaC templates for security misconfigurations before they reach production.

Common findings:

| Misconfiguration | Risk | Remediation |
|-----------------|------|-------------|
| S3 bucket with public ACL | Data exposure | Set `acl = "private"` |
| Container running as root | Privilege escalation | Set `runAsNonRoot: true` |
| EBS volume without encryption | Data-at-rest exposure | Set `encrypted = true` |
| Security group with 0.0.0.0/0 ingress | Network exposure | Restrict to known CIDR blocks |
| Pod with `hostNetwork: true` | Node network access | Remove hostNetwork |
| StorageClass without encryption | Data-at-rest exposure | Enable encryption |

```bash
# Trivy scans Terraform files
trivy config ./terraform/

# Snyk scans IaC templates
snyk iac test ./terraform/
```

### Fix Advice

Snyk's signature feature is actionable fix advice. When a vulnerability is found, Snyk tells you exactly which version to upgrade to and whether the fix introduces breaking changes:

```
Recommendation:
  Upgrade axios from 1.6.0 to 1.7.2
  This is a patch update — no breaking changes expected.
  Snyk has verified that this fix resolves CVE-2024-XXXX.
```

Trivy does not provide fix PRs but does show the "Fixed in" version for each CVE.

### Policy Engine

Snyk's policy engine lets teams define rules for when to block a deployment:

```yaml
# .snyk policy file
version: v1.25.0
ignore:
  SNYK-JS-PATHPARSE-1072936:
    - '*':
        reason: 'Path parse issue has no impact in browser'
        expires: '2025-12-31'
patch:
  SNYK-JS-LODASH-567746:
    - 'frontend > lodash':
        patched: '2024-06-01'
```

Each rule can specify an expiry date, a justification, and the applicable paths. Policies can be checked into the repository and applied automatically in CI.

### Severity Thresholds & Fail Conditions

Both tools support fail-on-severity thresholds in CI. The common pattern is: allow `low` and `medium`, warn on `high`, and fail on `critical`.

```yaml
# Trivy in CI
- run: |
    trivy image --severity CRITICAL,HIGH --exit-code 1 my-app:latest

# Snyk in CI
- run: |
    snyk test --severity-threshold=high
```

### SBOM Generation

An SBOM is a machine-readable inventory of all components in an artifact. Both tools generate SBOMs in CycloneDX or SPDX format:

```bash
# Trivy SBOM
trivy image --format cyclonedx --output sbom.json node:20-alpine

# Snyk SBOM (requires Snyk AppRisk)
snyk sbom --format cyclonedx++1.4
```

SBOMs are used for vulnerability disclosure, license compliance, and supply-chain audits.

## Basic usage example with code

### 1. Install Trivy

```bash
# Windows (Chocolatey)
choco install trivy

# macOS (Homebrew)
brew install trivy

# Linux
wget https://github.com/aquasecurity/trivy/releases/latest/download/trivy_0.50.0_Linux-64bit.deb
sudo dpkg -i trivy_*.deb

# Verify
trivy --version
```

### 2. Install Snyk CLI

```bash
npm install -g snyk
snyk auth  # Opens browser to authenticate with your Snyk account
snyk --version
```

### 3. Scan a container image with Trivy

```bash
# Build the image first
docker build -t my-app:latest .

# Scan it
trivy image my-app:latest
```

Trivy output groups findings by severity. A non-zero exit code is returned if vulnerabilities above the threshold are found:

```bash
# Fail only on CRITICAL
trivy image --severity CRITICAL --exit-code 1 my-app:latest
```

### 4. Scan a container image with Snyk

```bash
# Using the container CLI
snyk container test my-app:latest --file=Dockerfile

# Using the monitor command to track in the Snyk dashboard
snyk container monitor my-app:latest
```

### 5. Scan IaC with Trivy

```terraform
# main.tf (vulnerable example)
resource "aws_s3_bucket" "data" {
  bucket = "my-company-data"
  acl    = "public-read"  # MISCONFIGURATION
}
```

```bash
trivy config .
```

Trivy will flag the public-read ACL and suggest setting `acl = "private"`.

### 6. Scan IaC with Snyk

```bash
snyk iac test ./terraform/
```

Snyk also supports `snyk iac describe` to compare deployed infrastructure against the Terraform state file and detect drift.

### 7. CI/CD pipeline integration (GitHub Actions — Trivy)

```yaml
# .github/workflows/trivy-scan.yml
name: Trivy Security Scan

on:
  push:
    branches: [main]
  pull_request:

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build Docker image
        run: docker build -t my-app:latest .

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: my-app:latest
          format: sarif
          output: trivy-results.sarif
          severity: CRITICAL,HIGH
          exit-code: 1

      - name: Upload Trivy results to GitHub Security tab
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: trivy-results.sarif
```

### 8. CI/CD pipeline integration (GitHub Actions — Snyk)

```yaml
# .github/workflows/snyk-scan.yml
name: Snyk Security Scan

on:
  push:
    branches: [main]
  pull_request:

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Run Snyk to check for vulnerabilities
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

      - name: Monitor in Snyk dashboard
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          command: monitor
```

### 9. Generate an SBOM with Trivy

```bash
trivy image --format cyclonedx --output sbom.cyclonedx.json my-app:latest
```

### 10. Compare packages between Snyk and Trivy

```bash
# Trivy: show only fixable vulnerabilities with CVSS score > 5
trivy image --severity MEDIUM,HIGH,CRITICAL --ignore-unfixed my-app:latest

# Snyk: test and open a fix PR
snyk monitor --org=my-org
snyk wizard  # Interactive fix guidance
```

## Related tools mentioned in the textbook

- **Dependabot** — Automated dependency updates. Dependabot opens PRs to fix vulnerable dependencies; Snyk does the same via `snyk fix`, while Trivy provides the vulnerability data but leaves remediation to the developer.
- **CodeQL** — SAST analysis for application code. Snyk/Trivy cover dependencies and containers; CodeQL covers your own source code. Together they form a comprehensive security scanning suite.
- **Docker** — Container images are the primary target for Trivy and Snyk container scans. Multi-stage Dockerfiles (Chapter 8) produce smaller images with fewer attack surfaces.
- **Kubernetes** — Trivy scans K8s manifests for misconfigurations. Snyk integrates with Kubernetes admission controllers to block vulnerable deployments at runtime.
- **Terraform** — IaC scanning targets Terraform state files and HCL templates. Both Snyk and Trivy detect cloud resource misconfigurations before `terraform apply`.
- **GitHub Code Scanning** — SARIF output from Trivy can be uploaded to the GitHub Security tab, where it appears alongside CodeQL results.
