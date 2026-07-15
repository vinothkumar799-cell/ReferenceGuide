---
title: CodeQL
category: Security
difficulty: Advanced
---

## What it is

CodeQL is a semantic code analysis engine developed by GitHub that treats code as data. Instead of scanning for fixed patterns like traditional SAST tools, CodeQL lets you write **queries** against a relational database of code — the CodeQL database — allowing you to find vulnerabilities, bugs, and code smells with precision far beyond regex or AST-based tools.

A CodeQL database contains a full representation of the codebase: every variable, function, expression, control-flow path, and data-flow edge. Queries are written in QL, a declarative, object-oriented query language that resembles SQL but is purpose-built for code analysis. This means you can express complex patterns like "is there a path from user input to a dangerous sink that goes through no sanitizer?" — a question that is essentially **taint tracking** — in a few lines of QL.

CodeQL powers GitHub's **code scanning** feature. Every push to a public repository on GitHub.com that has CodeQL enabled triggers a scan. Alerts appear in the Security tab, showing the vulnerability, the exact location, and suggested fixes.

## Why it's used in the textbook

CodeQL is introduced in **Chapter 7** (Testing & Quality Gates) as a quality gate for security before deployment, and revisited in **Chapter 10** (Security Hardening) for deeper threat modeling and custom query writing.

The textbook uses CodeQL to:

- **Automate SAST scanning** — enforce that no pull request containing a critical vulnerability can be merged.
- **Teach query-driven security** — move developers from "run a scanner and fix the list" to "investigate how data flows through your application."
- **Demonstrate CI-integrated security** — CodeQL runs in GitHub Actions alongside linting, testing, and building, giving immediate feedback.
- **Cover custom query authoring** — the textbook walks through writing a query to detect hardcoded API keys or mass-assignment vulnerabilities.
- **Enforce quality gates** — branch protection rules block merges if CodeQL finds errors classified above a configurable severity threshold.

## Key concepts explained simply

### SAST (Static Application Security Testing)

SAST analyzes source code without executing it. It finds vulnerabilities early in the development lifecycle, often during the coding phase itself. CodeQL is a SAST tool — it never compiles or runs the code; it builds a semantic model of the code and runs queries against that model.

| Aspect | SAST (CodeQL) | DAST (e.g., OWASP ZAP) |
|--------|---------------|------------------------|
| When | Pre-deployment, during coding | Post-deployment, against running app |
| Access | Full source code | Only exposed endpoints |
| Findings | Line-accurate with fix suggestions | Endpoint-level with payload examples |
| Coverage | All code paths | Only reachable paths |

### QL Query Language

QL is CodeQL's declarative query language. A query defines **classes** (logical sets of things like "all HTTP request handlers") and then writes conditions over those classes. QL queries have a **select** clause that defines what to output when a condition is satisfied.

```ql
import javascript

from RemoteFlowSource src, SinkKind sink
where sink = "sql"
select src, "This remote input reaches an SQL query"
```

This imports the JavaScript model, finds every place where remote input (`src`) flows into an SQL sink, and produces an alert.

### CodeQL Databases

A CodeQL database is a relational representation of the source code. It contains:

- **Source tables** — every file, line, and token.
- **AST tables** — the abstract syntax tree with parent-child relationships.
- **Data-flow tables** — edges representing how values propagate through variables, function calls, returns, and property accesses.
- **Control-flow tables** — edges representing execution order (statement sequences, branches, loops).
- **Call-graph tables** — which functions call which other functions.

Building a database is the first step:

```bash
codeql database create ./codeql-db --language=javascript --source-root=./src
```

### Built-in Queries (Suites)

CodeQL ships with hundreds of pre-written queries organised into **suites** by severity and type:

| Suite | What it catches |
|-------|-----------------|
| `code-scanning` | Default suite — XSS, SQLi, command injection, path traversal |
| `security-extended` | The default suite plus less common patterns (CSRF, open redirect) |
| `security-and-quality` | The extended suite plus code-quality issues (dead code, unused params) |

Run a suite against a database:

```bash
codeql database analyze ./codeql-db --format=sarif-latest --output=results.sarif javascript-code-scanning.qls
```

### Data-Flow & Taint Tracking

The most powerful CodeQL feature is **taint tracking**. A taint-tracking query finds paths from **sources** (places untrusted data enters the system — HTTP request bodies, file uploads, environment variables) to **sinks** (dangerous operations — SQL queries, `eval()`, file writes, command execution) optionally passing through **sanitizers** (functions that clean the input, like `.trim()` or a dedicated validator).

```ql
import javascript
import semmle.javascript.security.dataflow.SqlInjection

from SqlInjection::Configuration config, 
    SqlInjection::ExprSink sink, 
    DataFlow::Node src
where config.hasFlowPath(src, sink)
select sink, "This query depends on a $@ source.", src, "user-provided value"
```

This query is from the built-in SQL injection detection. It finds every path from a source to an SQL sink and reports the sink location with a reference to the source.

### Query Metadata & Alert Severity

Every QL query file can declare metadata that controls how results appear:

```ql
/**
 * @name Hardcoded API key
 * @description Detects hardcoded API keys in source code
 * @kind path-problem
 * @problem.severity error
 * @security-severity 7.5
 * @precision high
 * @id js/hardcoded-api-key
 */
```

- `@kind`: `problem` for a simple alert, `path-problem` for a source-to-sink path.
- `@problem.severity`: `error`, `warning`, or `recommendation`.
- `@security-severity`: CVSS-like score from 0.0 to 10.0.
- `@precision`: how often this query produces a true positive.

### SARIF Output

CodeQL outputs results in the SARIF (Static Analysis Results Interchange Format) format, which GitHub Code Scanning ingests and displays as alerts with file locations, descriptions, and suggested fixes.

## Basic usage example with code

### 1. Install the CodeQL CLI

```bash
# Download the CodeQL CLI bundle
wget https://github.com/github/codeql-cli-binaries/releases/latest/download/codeql-linux64.zip
unzip codeql-linux64.zip -d ~/codeql
export PATH="$HOME/codeql/codeql:$PATH"

# Verify
codeql --version
```

### 2. Create a CodeQL database

```bash
git clone https://github.com/your-org/your-project.git
cd your-project

codeql database create ./codeql-db \
    --language=javascript \
    --source-root=. \
    --command="npm run build"
```

The `--command` is optional for languages like JavaScript; for compiled languages (Java, C++, C#) you must provide the build command so CodeQL can capture the full symbol information.

### 3. Run the default code-scanning suite

```bash
codeql database analyze ./codeql-db \
    --format=sarif-latest \
    --output=results.sarif \
    javascript-code-scanning.qls
```

### 4. View results with the SARIF viewer

```bash
# Install the SARIF viewer extension in VS Code, then
code results.sarif
```

Or upload to GitHub Code Scanning:

```bash
gh api /repos/:owner/:repo/code-scanning/sarifs \
    -f commit_sha="$(git rev-parse HEAD)" \
    -f sarif="$(base64 -w0 results.sarif)"
```

### 5. Integrate with GitHub Actions

```yaml
# .github/workflows/codeql.yml
name: "CodeQL"

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 8 * * 1'  # weekly

jobs:
  analyze:
    name: Analyze
    runs-on: ubuntu-latest
    permissions:
      security-events: write

    strategy:
      fail-fast: false
      matrix:
        language: ['javascript', 'typescript']

    steps:
      - uses: actions/checkout@v4

      - uses: github/codeql-action/init@v3
        with:
          languages: ${{ matrix.language }}
          queries: security-and-quality

      - uses: github/codeql-action/analyze@v3
```

### 6. Write a custom query: detect hardcoded passwords

```ql
/**
 * @name Hardcoded password
 * @description Detects hardcoded passwords or secrets in string literals
 * @kind problem
 * @problem.severity error
 * @id custom/hardcoded-password
 */

import javascript

from StringLiteral s
where 
    s.getStringValue().regexpMatch("(?i).*(password|secret|api.?key).*") and
    s.getStringValue().matches("%'%\"%") = false
select s, "Hardcoded string looks like a credential."
```

Save as `hardcoded-password.ql` and run:

```bash
codeql database analyze ./codeql-db \
    --format=sarif-latest \
    --output=custom-results.sarif \
    ./hardcoded-password.ql
```

### 7. Custom taint-tracking query

```ql
/**
 * @name Mass assignment detection
 * @description Detects when user input flows into a database update without whitelisting fields
 * @kind path-problem
 * @problem.severity warning
 * @id custom/mass-assignment
 */

import javascript

class MassAssignmentConfig extends TaintTracking::Configuration {
  MassAssignmentConfig() { this = "MassAssignmentConfig" }

  override predicate isSource(DataFlow::Node node) {
    node instanceof RemoteFlowSource
  }

  override predicate isSink(DataFlow::Node node) {
    exists(CallExpr c |
      c.getCalleeName() = "update" and
      node = c.getArgument(1)
    )
  }
}

from MassAssignmentConfig config, DataFlow::Node src, DataFlow::Node sink
where config.hasFlowPath(src, sink)
select sink, "User input reaches a database update at $@.", src, "this source"
```

### 8. SARIF results in CI

Configure branch protection rules to require CodeQL analysis to pass:

```yaml
# In your branch protection settings or via GitHub API
required_status_checks:
  contexts:
    - "CodeQL / Analyze (javascript)"
    - "CodeQL / Analyze (typescript)"
```

### 9. Useful CodeQL CLI commands

```bash
codeql database create                       # Build a database from source
codeql database analyze                      # Run queries against a database
codeql database upgrade                      # Upgrade an old database format
codeql query compile                         # Compile a query without running it
codeql query run                             # Run a query directly against a database
codeql pack install                          # Install query pack dependencies
codeql pack create                           # Package custom queries for distribution
codeql resolve queries                       # List available queries in a pack
```

## Related tools mentioned in the textbook

- **GitHub Code Scanning** — The GitHub-native surface that displays CodeQL results as pull request annotations and Security tab alerts. Covered alongside CodeQL in Chapters 7 and 10.
- **Dependabot** — Automated dependency updates with security patches. Works alongside CodeQL: Dependabot fixes known-vulnerability dependencies; CodeQL finds unknown vulnerabilities in your own code.
- **Docker** — Container images scanned by Trivy/Snyk for OS-level and library-level CVEs. CodeQL complements container scanning by analyzing application source code.
- **ESLint** — Linting rules for code quality and JavaScript-specific anti-patterns. CodeQL covers security patterns that ESLint rules typically don't address.
- **Playwright** — E2E testing framework. While CodeQL catches security issues statically, Playwright tests validate that security controls work correctly at runtime.
