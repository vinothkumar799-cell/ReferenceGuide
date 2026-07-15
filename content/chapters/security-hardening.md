---
title: Security Hardening
subtitle: Protecting AI Agents from Vulnerabilities and Compliance Risks
description: Fortify your AI agent systems against the OWASP Top 10, implement CSP headers, Redis-based rate limiting, input sanitization, dependency and secrets scanning, DAST automation, and build toward SOC 2 and GDPR compliance.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapter 9 (Observability & Operations)
  - Docker & Docker Compose installed
  - A running AI agent application to harden
  - Node.js 18+ for npm audit and security tools
learningObjectives:
  - Mitigate all OWASP Top 10 vulnerabilities relevant to AI agent systems
  - Implement Content Security Policy (CSP) headers for frontend protection
  - Configure Redis-backed rate limiting for API endpoints
  - Sanitize user input with DOMPurify to prevent XSS
  - Set up automated dependency scanning with Snyk and Dependabot
  - Detect leaked secrets with TruffleHog in CI/CD pipelines
  - Run OWASP ZAP DAST scans against agent endpoints
  - Prepare documentation and controls for SOC 2 and GDPR audits
keyConcepts:
  - OWASP Top 10
  - Content Security Policy (CSP)
  - Rate Limiting (Token Bucket / Sliding Window)
  - Redis
  - DOMPurify (Input Sanitization)
  - Dependency Scanning (Snyk, Dependabot, Trivy)
  - Secrets Detection (TruffleHog)
  - OWASP ZAP (DAST)
  - SOC 2 Trust Services Criteria
  - GDPR Compliance
---

# Chapter 12: Security Hardening

## Protecting AI Agents from Vulnerabilities and Compliance Risks

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Mitigate all OWASP Top 10 vulnerabilities relevant to AI agent systems
- ✅ Implement Content Security Policy (CSP) headers for frontend protection
- ✅ Configure Redis-backed rate limiting for API endpoints
- ✅ Sanitize user input with DOMPurify to prevent XSS
- ✅ Set up automated dependency scanning with Snyk and Dependabot
- ✅ Detect leaked secrets with TruffleHog in CI/CD pipelines
- ✅ Run OWASP ZAP DAST scans against agent endpoints
- ✅ Prepare documentation and controls for SOC 2 and GDPR audits

---

### ⏱️ Time Estimate: 2-3 hours

### 📋 Prerequisites
- Chapter 9 (Observability & Operations) completed
- Docker & Docker Compose installed
- A running AI agent application to harden
- Node.js 18+ for npm audit and security tools

---

## 10.1 The Threat Landscape for AI Agents

AI agents introduce unique security risks beyond traditional web apps:

| Attack Vector | Risk | Severity |
|---------------|------|----------|
| Prompt Injection (direct) | Agent executes malicious instructions | Critical |
| Indirect Prompt Injection | Attacker-controlled context poisons agent | Critical |
| Tool Manipulation | Agent calls unauthorized tools/external APIs | High |
| LLM Data Leakage | PII exposed in prompts to third-party APIs | Critical |
| Insecure Output Handling | LLM generates XSS or malicious code | High |
| Agent-to-Agent Attacks | Compromised agent infects peers | High |
| API Key Theft | Stolen credentials used at scale | Critical |

### OWASP Top 10 for AI Agents

| # | Vulnerability | AI Agent Mitigation |
|---|---------------|---------------------|
| 1 | Broken Access Control | Tool permission model, least privilege |
| 2 | Cryptographic Failures | Encrypt API keys, never log prompts with PII |
| 3 | Injection | Input sanitization + output validation |
| 4 | Insecure Design | Limit tool scope, chain depth limits |
| 5 | Security Misconfiguration | Disable debug mode, strict CORS |
| 6 | Vulnerable Components | Snyk/Trivy scanning in CI/CD |
| 7 | Auth Failures | Short-lived tokens, MFA for admin |
| 8 | Data Integrity | Prompt tampering detection |
| 9 | Logging Failures | Structured audit trails (from Ch 9) |
| 10 | SSRF | URL allowlist, no external fetch by default |

---

## 10.2 Content Security Policy (CSP)

CSP prevents XSS by telling the browser which sources are trusted.

```javascript
// middleware/csp.js (Next.js)
export function middleware(request) {
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'unsafe-inline'`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: https:`,
    `connect-src 'self' https://api.openai.com https://api.anthropic.com`,
    `frame-ancestors 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `object-src 'none'`,
    `upgrade-insecure-requests`,
  ].join("; ");

  const response = NextResponse.next();
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return response;
}
```

```bash
# Verify CSP headers
curl -I http://localhost:3000 | findstr "Content-Security-Policy"
```

---

## 10.3 Rate Limiting with Redis

Rate limiting protects against abuse, token theft, accidental loops, and cost overruns.

```typescript
// middleware/rateLimiter.ts
import { Redis } from "ioredis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = new Redis(process.env.REDIS_URL!);

export const userRatelimit = new Ratelimit({
  redis, limiter: Ratelimit.slidingWindow(10, "1 m"), prefix: "rl:user",
});
export const ipRatelimit = new Ratelimit({
  redis, limiter: Ratelimit.slidingWindow(5, "1 m"), prefix: "rl:ip",
});
export const globalRatelimit = new Ratelimit({
  redis, limiter: Ratelimit.slidingWindow(100, "1 m"), prefix: "rl:global",
});
```

```typescript
// middleware/rateLimiterMiddleware.ts
export async function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const [user, ip, global] = await Promise.all([
    userRatelimit.limit(req.user?.id || "anon"),
    ipRatelimit.limit(req.ip || "unknown"),
    globalRatelimit.limit("global"),
  ]);
  res.setHeader("X-RateLimit-Remaining", user.remaining);
  if (!user.success || !ip.success || !global.success) {
    return res.status(429).json({ error: "Too many requests", retryAfter: Math.ceil((user.reset - Date.now()) / 1000) });
  }
  next();
}
```

```yaml
# docker-compose.redis.yml
services:
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    volumes: [redis_data:/data]
    command: redis-server --requirepass ${REDIS_PASSWORD} --appendonly yes
volumes: {redis_data:}
```

```bash
# Test rate limiting: first 10 pass, next 5 get 429
for ($i=0; $i -lt 15; $i++) { curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/agent/chat }
```

---

## 10.4 Input Sanitization with DOMPurify

AI agent UIs render user input, LLM outputs, and tool results — any can introduce XSS.

```typescript
// lib/sanitize.ts
import DOMPurify from "dompurify";
import { JSDOM } from "jsdom";

const purify = DOMPurify(new JSDOM("").window);

export function sanitize(input: string): string {
  return purify.sanitize(input, {
    ALLOWED_TAGS: ["b", "i", "em", "strong", "a", "code", "pre", "ul", "ol", "li", "p", "br"],
    ALLOWED_ATTR: ["href", "target", "rel"],
    FORBID_TAGS: ["style", "script", "iframe", "object", "embed"],
    FORBID_ATTR: ["onerror", "onload", "onclick"],
  });
}

export function validateLLMOutput(output: string) {
  const issues: string[] = [];
  if (/ignore previous instructions/i.test(output)) issues.push("Prompt injection pattern");
  if (/<script[\s>]/i.test(output)) issues.push("Script tag in output");
  return { safe: issues.length === 0, sanitized: sanitize(output), issues };
}
```

```tsx
// components/ChatMessage.tsx
export function ChatMessage({ role, content }: { role: string; content: string }) {
  const { safe, sanitized, issues } = validateLLMOutput(content);
  if (!safe) console.warn("Sanitized content:", issues);
  return (
    <div className={`message message-${role}`}>
      <div dangerouslySetInnerHTML={{ __html: sanitized }} />
    </div>
  );
}
```

---

## 10.5 Dependency Scanning

### Snyk

```bash
npm install -g snyk
snyk auth
snyk test --severity-threshold=high   # Fail CI on high/critical
snyk monitor                           # Continuous monitoring
snyk container test your-image:latest  # Docker image scan
```

### Dependabot (GitHub)

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule: {interval: "weekly", day: "monday"}
    open-pull-requests-limit: 10
    labels: ["dependencies", "security"]
    reviewers: ["team-security"]
```

### Trivy

```bash
docker run --rm aquasec/trivy image your-image:latest
docker run --rm aquasec/trivy fs /project --severity CRITICAL,HIGH
```

### CI/CD Pipeline

```yaml
# .github/workflows/security-scan.yml
on: [push, pull_request]
jobs:
  snyk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: snyk/actions/node@master
        env: {SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}}
        with: {args: --severity-threshold=high, sarif: true}
  trivy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t app:latest .
      - uses: aquasecurity/trivy-action@master
        with: {image-ref: app:latest, format: sarif, severity: CRITICAL,HIGH}
```

---

## 10.6 Secrets Detection

### TruffleHog

```bash
pip install trufflehog
trufflehog filesystem --directory . --results=verified
trufflehog github --repo https://github.com/your-org/your-repo
trufflehog filesystem --directory . --entropy=True  # Catches custom secrets
```

### Pre-commit Hook

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/trufflesecurity/trufflehog
    rev: v3.63.0
    hooks:
      - id: trufflehog
        args: [--fail, --no-update, --only-verified]
```

### GitLeaks Alternative

```bash
gitleaks detect --source . --verbose
gitleaks protect --staged --verbose  # Pre-commit
```

### CI Step

```yaml
# .github/workflows/secrets-scan.yml
jobs:
  trufflehog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: {fetch-depth: 0}
      - uses: trufflesecurity/trufflehog@main
        with: {path: ./, base: main, head: HEAD, extra_args: --only-verified --fail}
```

---

## 10.7 OWASP ZAP DAST Scans

DAST finds runtime vulnerabilities by actively attacking your running application.

```yaml
# docker-compose.zap.yml
services:
  zap:
    image: ghcr.io/zaproxy/zaproxy:stable
    command: ["zap.sh", "-cmd", "-port", "8080", "-host", "0.0.0.0", "-config", "api.disablekey=true", "-config", "api.addrs.addr.name=.*", "-config", "api.addrs.addr.regex=true"]
    ports: ["8080:8080"]
    volumes: [./zap-reports:/zap/wrk]
    network_mode: "host"
```

```python
# scripts/zap_scan.py
import requests, time, json

ZAP = "http://localhost:8080"
TARGET = "http://host.docker.internal:3000"

def scan(url: str, endpoint: str):
    sid = requests.get(f"{ZAP}/JSON/{endpoint}/action/scan/", params={"url": url}).json()
    sid = list(sid.values())[0]
    while int(requests.get(f"{ZAP}/JSON/{endpoint}/view/status/", params={"scanId": sid}).json()["status"]) < 100:
        time.sleep(5)
    return sid

scan(TARGET, "spider")
scan(TARGET, "ascan")
alerts = requests.get(f"{ZAP}/JSON/core/view/alerts/").json().get("alerts", [])
with open("zap-reports/report.json", "w") as f:
    json.dump([{"risk": a["risk"], "name": a["name"], "solution": a["solution"]} for a in alerts], f, indent=2)
print(f"{len(alerts)} alerts found")
```

### CI/CD ZAP

```yaml
# .github/workflows/dast-scan.yml
on: {schedule: [{cron: "0 3 * * 0"}]}
jobs:
  zap:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker compose up -d && sleep 30
      - uses: zaproxy/action-full-scan@v0.10.0
        with: {target: "http://localhost:3000", cmd_options: "-a -j"}
      - uses: actions/upload-artifact@v4
        with: {name: zap-report, path: report_html.html}
```

---

## 10.8 SOC 2 & GDPR Compliance Preparation

### SOC 2 Trust Services Criteria

| Criteria | AI Agent Controls |
|----------|-------------------|
| Security | Auth, rate limiting, CSP, sanitization, scanning |
| Availability | Observability (Ch 9), uptime SLOs, redundancy |
| Processing Integrity | Output validation, audit logs, prompt verification |
| Confidentiality | Encryption, key management, data minimization |
| Privacy | Consent, retention policies, PII redaction in logs |

### GDPR Requirements

| Article | Requirement | Implementation |
|---------|-------------|----------------|
| Art. 5 | Lawfulness, transparency | Explain agent decisions |
| Art. 15 | Right of access | Export user data + interactions |
| Art. 17 | Right to erasure | Delete user data + agent logs |
| Art. 22 | Automated decisions | Opt-out from agent decisions |
| Art. 32 | Security | All controls in this chapter |

### Evidence Folder Structure

```
compliance/
├── soc2/
│   ├── control-matrix.md
│   ├── evidence/
│   │   ├── penetration-test-report.pdf
│   │   ├── snyk-report.json
│   │   ├── trivy-report.sarif
│   │   └── zap-report.html
│   └── policies/
│       ├── incident-response.md
│       ├── change-management.md
│       └── data-retention.md
└── gdpr/
    ├── data-flow-diagram.md
    ├── data-processing-agreement.md
    ├── record-of-processing-activities.md
    ├── consent-management.md
    └── data-subject-request-procedures.md
```

### Data Flow

```
User → [Sanitize Input] → Agent Logic → [Validate Output] → User
                                    ↓                         ↑
                              LLM Provider ------------------+
                                    ↓
                           Audit Logs (encrypted)
```

---

## 🎯 Chapter 11 Exercises

### Exercise 1: Implement Security Middleware (45 min)
Add CSP headers, Redis rate limiting (3 tiers), and DOMPurify sanitization to your agent. Verify: CSP blocks inline scripts, rate limiting returns 429 after burst, XSS payloads are stripped.

### Exercise 2: Run Security Scans (30 min)
Run `snyk test --severity-threshold=high` and fix all findings. Run `trufflehog filesystem --directory .` and verify clean. Start OWASP ZAP and run full DAST scan. Write remediation for any HIGH alerts.

### Exercise 3: Secrets Detection Drill (20 min)
1. Add a fake API key to `.env.test`: `echo "sk-proj-FakeKey123" >> .env.test`
2. Run `trufflehog filesystem --directory . --entropy=True` to detect it
3. Remove the key, add `.env.test` to `.gitignore`
4. Configure pre-commit hook with TruffleHog to prevent future leaks

### Exercise 4: Build Compliance Evidence (30 min)
Create `compliance/` folder with SOC 2 control matrix, data-flow diagram, and DPIA template. Add `SECURITY.md` with supported versions, vulnerability reporting, and disclosure timeline.

---

## 📚 Chapter 11 Prompt Library

### Prompt 10.1: Security Review Agent
```
Act as a Senior AppSec Engineer. Review my AI agent project.
Stack: [Next.js / FastAPI / Express]
Agent: [LangChain / custom]
Review: frontend (CSP/XSS/CSRF), backend (validation/rate limiting/auth),
infrastructure (Docker/secrets), AI-specific (prompt injection/tool perms),
CI/CD (pipeline security, secret scanning).
Output: severity-sorted table with exploitation scenario and fix code.
```

### Prompt 10.2: Hardening Config Generator
```
Act as a DevOps Security Specialist. Generate hardened configs for:
Type: [Next.js / FastAPI / Express]
Deploy: [Docker / K8s / Vercel]
Auth: [NextAuth / Auth0 / custom]
Generate: CSP headers, rate-limiter.ts, sanitizer.ts, docker-compose.yml
(non-root, read-only fs), .gitleaks.toml, SECURITY.md, GitHub Actions workflow.
```

### Prompt 10.3: Compliance Documentation Writer
```
Act as a Compliance Analyst (SOC 2 + GDPR). My AI agent:
- Data: [user messages, IP, email]
- Shared with: [OpenAI, Anthropic]
- Retention: [30 days]
- Region: [US/EU]
Generate: SOC 2 control matrix, RoPA table, DPA summary, DSAR procedure,
data retention policy, data flow diagram (Mermaid), incident response plan.
```

### Prompt 10.4: Incident Response Drill
```
Act as an Incident Response Lead. Tabletop exercise: [Prompt Injection / Key Leak / DDoS]
System: Docker, JWT, Grafana monitoring, PagerDuty on-call.
Generate timeline:
- Detection (0-5 min): alert names, dashboard panels
- Triage (5-15): investigation commands, LogQL queries
- Containment (15-60): mitigation steps, rate limit adjustments, key rotation
- Eradication (1-24h): root cause analysis, patch procedures
- Recovery (24-48h): verification, monitoring validation
- Post-mortem (48-72h): timeline, action items, SLO adjustments
```

---

## ✅ Chapter 11 Completion Checklist

- [ ] CSP headers implemented and verified (no script injection)
- [ ] Redis rate limiting with 3 tiers (user/IP/global)
- [ ] DOMPurify integrated for input and output
- [ ] All HIGH/CRITICAL dependencies resolved
- [ ] Secrets detection (TruffleHog) passing in CI/CD
- [ ] OWASP ZAP DAST scan completed with no CRITICAL findings
- [ ] Pre-commit hook prevents secret commits
- [ ] Security scanning in CI/CD pipeline
- [ ] SOC 2 control matrix documented
- [ ] GDPR artifacts created (RoPA, data flow, DPIA)
- [ ] SECURITY.md created in project root
- [ ] At least 3 exercises completed
- [ ] Prompts saved to personal prompt library

---

## 🔗 Next Chapter

**Chapter 12: Deployment & Scaling** — Take your hardened, observable AI agent to production with Docker orchestration, Kubernetes deployment, horizontal scaling, blue/green deployments, canary releases, and auto-scaling policies based on real-time metrics.
