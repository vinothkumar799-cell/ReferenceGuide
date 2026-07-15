---
title: Observability & Operations
subtitle: Monitoring, Logging, and Incident Response for AI Agents
description: Master the three pillars of observability—metrics, logs, and traces—with OpenTelemetry, the Grafana stack, SLO frameworks, and incident runbooks to keep AI agents running reliably in production.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapter 8 (Testing & Quality Assurance)
  - Docker & Docker Compose installed
  - Basic familiarity with PromQL or SQL
  - A running AI agent application to observe
learningObjectives:
  - Deploy the full Grafana stack (Loki, Grafana, Tempo, Prometheus) with Docker Compose
  - Instrument a Python AI agent with OpenTelemetry for metrics, logs, and traces
  - Build RED and USE method dashboards in Grafana
  - Define SLOs, SLIs, and SLAs with error budgets
  - Configure Alertmanager for on-call notifications
  - Write incident runbooks following industry best practices
keyConcepts:
  - Three Pillars of Observability
  - OpenTelemetry (OTel)
  - Grafana Stack (Loki, Tempo, Prometheus, Grafana)
  - RED Method (Rate, Errors, Duration)
  - USE Method (Utilization, Saturation, Errors)
  - SLO / SLI / SLA
  - Error Budgets
  - Alertmanager
  - Distributed Tracing
  - Synthetic Monitoring
---

# Chapter 11: Observability & Operations

## Monitoring, Logging, and Incident Response for AI Agents

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Deploy the full Grafana stack (Loki, Grafana, Tempo, Prometheus) with Docker Compose
- ✅ Instrument a Python AI agent with OpenTelemetry for metrics, logs, and traces
- ✅ Build RED and USE method dashboards in Grafana
- ✅ Define SLOs, SLIs, and SLAs with error budgets
- ✅ Configure Alertmanager for on-call notifications
- ✅ Write incident runbooks following industry best practices

---

### ⏱️ Time Estimate: 2-3 hours

### 📋 Prerequisites
- Chapter 8 (Testing & Quality Assurance) completed
- Docker & Docker Compose installed
- Basic familiarity with PromQL or SQL
- A running AI agent application to observe

---

## 9.1 Why Observability Matters for AI Agents

Observability answers **why** something broke. For AI agents, probabilistic outputs, multi-step chains, and black-box LLM decisions make this critical. You cannot debug tool selection, detect LLM degradation, measure prompt quality, or audit decisions without it.

| Traditional App | AI Agent System |
|----------------|-----------------|
| Deterministic | Probabilistic outputs |
| Predictable latency | LLM call variance |
| Simple request/response | Multi-step tool chains |
| Known failure modes | Hallucinations |
| Human-debuggable | Black-box LLM decisions |

---

## 9.2 The Three Pillars of Observability

### Metrics (What's Happening?)

Numeric aggregations over time — counters, gauges, histograms.

| Metric | Type | Purpose |
|--------|------|---------|
| `llm_requests_total` | Counter | Request volume per LLM provider |
| `llm_duration_seconds` | Histogram | Latency distribution (p50/p95/p99) |
| `llm_tokens_total` | Counter | Token consumption per model |
| `agent_actions_total` | Counter | Tool usage frequency |
| `agent_errors_total` | Counter | Error rate by error type |
| `agent_chain_depth` | Gauge | Current chain complexity |

### Logs (Why Did It Happen?)

Discrete events with timestamps and structured payloads:

```json
{
  "timestamp": "2025-07-14T10:30:15.123Z",
  "level": "INFO",
  "service": "agent",
  "trace_id": "abc123",
  "span_id": "def456",
  "model": "gpt-4",
  "prompt_tokens": 450,
  "completion_tokens": 120,
  "duration_ms": 2340,
  "tool_chosen": "search_web",
  "user_id": "user_789"
}
```

**Best practice:** Always log in structured JSON format.

### Traces (How Did It Happen?)

A single request tracked across all services and LLM calls:

```
Trace: abc123
├── Root: /api/agent/chat          (2ms)
├── authenticate_user              (2ms)
├── process_message                (15ms)
│   ├── llm_call_openai           (2.3s) ← bottleneck
│   │   └── tokenize_input        (45ms)
│   └── parse_response             (8ms)
├── execute_tool_search           (1.1s)
└── format_response                (5ms)
Total: 3.5s  LLM: 66%  Tools: 31%  Other: 3%
```

---

## 9.3 Deploying the Grafana Stack (LGTM)

The **LGTM stack** — Loki (logs), Grafana (dashboards), Tempo (traces), Prometheus (metrics).

```yaml
# docker-compose.observability.yml
services:
  prometheus:
    image: prom/prometheus:latest
    volumes: [./prometheus.yml:/etc/prometheus/prometheus.yml, prometheus_data:/prometheus]
    ports: ["9090:9090"]
  loki:
    image: grafana/loki:latest
    ports: ["3100:3100"]
    command: -config.file=/etc/loki/local-config.yaml
  tempo:
    image: grafana/tempo:latest
    ports: ["3200:3200", "4317:4317", "4318:4318"]
    command: -config.file=/etc/tempo.yaml
    volumes: [./tempo.yml:/etc/tempo.yaml]
  grafana:
    image: grafana/grafana:latest
    ports: ["3000:3000"]
    environment: [GF_AUTH_ANONYMOUS_ENABLED=true]
    volumes: [grafana_data:/var/lib/grafana]
  alertmanager:
    image: prom/alertmanager:latest
    ports: ["9093:9093"]
    volumes: [./alertmanager.yml:/etc/alertmanager/alertmanager.yml]
volumes: {prometheus_data:, grafana_data:}
```

```yaml
# prometheus.yml
global: {scrape_interval: 15s, evaluation_interval: 15s}
rule_files: ["alerts.yml"]
alerting:
  alertmanagers: [{static_configs: [{targets: ["alertmanager:9093"]}]}]
scrape_configs:
  - job_name: "ai-agent"
    static_configs: [{targets: ["host.docker.internal:8000"]}]
    metrics_path: "/metrics"
```

```yaml
# tempo.yml
server: {http_listen_port: 3200}
distributor:
  receivers:
    otlp:
      protocols:
        grpc: {endpoint: 0.0.0.0:4317}
        http: {endpoint: 0.0.0.0:4318}
ingester: {trace_idle_period: 10s, max_block_duration: 5m}
compactor: {compaction: {block_retention: 48h}}
storage:
  trace:
    backend: local
    local: {path: /var/tempo/traces}
    wal: {path: /var/tempo/wal}
```

```bash
docker compose -f docker-compose.observability.yml up -d
```

---

## 9.4 OpenTelemetry Instrumentation

OpenTelemetry (OTel) is the unified standard for metrics, logs, and traces.

```python
# instrumentation.py
from opentelemetry import trace, metrics
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.exporter.otlp.proto.grpc.metric_exporter import OTLPMetricExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.resources import Resource
from opentelemetry.instrumentation.requests import RequestsInstrumentor
from opentelemetry.instrumentation.logging import LoggingInstrumentor

def setup_otel(service_name: str = "ai-agent"):
    provider = TracerProvider(resource=Resource.create({"service.name": service_name}))
    provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(endpoint="http://localhost:4317")))
    trace.set_tracer_provider(provider)

    reader = PeriodicExportingMetricReader(OTLPMetricExporter(endpoint="http://localhost:4317"), export_interval_millis=15_000)
    metrics.set_meter_provider(MeterProvider(resource=Resource.create({"service.name": service_name}), metric_readers=[reader]))

    RequestsInstrumentor().instrument()
    LoggingInstrumentor().instrument()
    return trace.get_tracer(__name__), metrics.get_meter(__name__)


# agent.py - Instrumented agent
tracer = trace.get_tracer(__name__)

meter = metrics.get_meter(__name__)
llm_requests = meter.create_counter("llm_requests_total", unit="1")
llm_duration = meter.create_histogram("llm_duration_seconds", unit="s")
llm_tokens = meter.create_counter("llm_tokens_total", unit="1")
agent_actions = meter.create_counter("agent_actions_total", unit="1")
agent_errors = meter.create_counter("agent_errors_total", unit="1")

class ObservableAgent:
    def process_message(self, user_input: str) -> str:
        with tracer.start_as_current_span("process_message") as span:
            span.set_attribute("input_length", len(user_input))
            try:
                with tracer.start_as_current_span("llm_call") as llm_span:
                    start = time.time()
                    response = self.llm.generate(user_input)
                    dur = time.time() - start
                    llm_span.set_attribute("duration_ms", dur * 1000)
                    llm_span.set_attribute("tokens", response.tokens_used)
                    llm_requests.add(1)
                    llm_duration.record(dur)
                    llm_tokens.add(response.tokens_used)

                if tool_name := response.tool_chosen:
                    with tracer.start_as_current_span(f"tool_{tool_name}") as tool_span:
                        self.execute_tool(tool_name, response.tool_args)
                        agent_actions.add(1, {"tool": tool_name})

                span.set_status(Status(StatusCode.OK))
                return response.content
            except Exception as e:
                span.record_exception(e)
                span.set_status(Status(StatusCode.ERROR, str(e)))
                agent_errors.add(1, {"error_type": type(e).__name__})
                raise
```

### Node.js Instrumentation

```typescript
import { NodeSDK } from "@opentelemetry/sdk-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-grpc";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-grpc";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";

const sdk = new NodeSDK({
  resource: { attributes: { "service.name": "ai-agent-ts" } },
  traceExporter: new OTLPTraceExporter({ url: "http://localhost:4317" }),
  metricReader: { exporter: new OTLPMetricExporter({ url: "http://localhost:4317" }), exportIntervalMillis: 15_000 },
  instrumentations: [new HttpInstrumentation()],
});
sdk.start();
```

---

## 9.5 RED and USE Method Dashboards

### RED Method (Services)

**R**ate — **E**rrors — **D**uration for service-oriented monitoring.

| Panel | PromQL |
|-------|--------|
| Request Rate | `rate(llm_requests_total[5m])` |
| Error Rate | `rate(agent_errors_total[5m])` |
| Latency p50 | `histogram_quantile(0.50, rate(llm_duration_seconds_bucket[5m]))` |
| Latency p95 | `histogram_quantile(0.95, rate(llm_duration_seconds_bucket[5m]))` |
| Latency p99 | `histogram_quantile(0.99, rate(llm_duration_seconds_bucket[5m]))` |
| Error Ratio | `rate(agent_errors_total[5m]) / rate(llm_requests_total[5m]) * 100` |

### USE Method (Infrastructure)

**U**tilization — **S**aturation — **E**rrors for resource monitoring.

| Panel | PromQL |
|-------|--------|
| CPU Utilization | `rate(process_cpu_seconds_total[5m]) * 100` |
| Memory Utilization | `process_resident_memory_bytes / 1e9` |
| Saturation | `rate(process_cpu_seconds_total[1m]) / rate(process_cpu_seconds_total[5m])` |
| Errors | `rate(agent_errors_total[5m])` |

---

## 9.6 SLO / SLI / SLA Framework

| Term | Meaning | Example |
|------|---------|---------|
| **SLI** | Specific measurable metric | LLM response latency (p95) |
| **SLO** | Target value for that metric | p95 < 5s over 30 days |
| **SLA** | Legal contract with consequences | < 5s p95 or refund 10% |
| **Error Budget** | Allowed failure window | 100% - SLO = 0.1% = 43 min/month |

### AI Agent SLOs

| SLI | SLO | Error Budget (30d) |
|-----|-----|--------------------|
| LLM p95 latency | < 5s | 99.9% → 43 min |
| Tool execution p95 | < 2s | 99.5% → 3.6 hr |
| Success rate | > 99% | 99% → 7.2 hr |
| Token budget | < 4096/req | 95% → 36 hr |

### Error Budget Policy

```yaml
error_budget:
  burn_rate:
    warning:  {threshold: 0.5, action: "Review changes, add monitoring"}
    critical: {threshold: 0.8, action: "Freeze deployments, trigger incident review"}
    exhausted: {threshold: 1.0, action: "Rollback to last known good"}
```

---

## 9.7 Alertmanager & Alerting

```yaml
# alerts.yml
groups:
  - name: ai-agent
    rules:
      - alert: HighLLMLatency
        expr: histogram_quantile(0.95, rate(llm_duration_seconds_bucket[5m])) > 5
        for: 5m
        labels: {severity: critical}
        annotations: {summary: "LLM p95 latency above 5s", description: "Current: {{ $value }}s"}
      - alert: HighErrorRate
        expr: rate(agent_errors_total[5m]) / rate(llm_requests_total[5m]) > 0.01
        for: 2m
        labels: {severity: critical}
        annotations: {summary: "Error rate above 1%", description: "Rate: {{ $value | humanizePercentage }}"}
      - alert: ErrorBudgetBurn
        expr: (1 - (rate(llm_requests_total[30d]) - rate(agent_errors_total[30d])) / rate(llm_requests_total[30d])) > 0.1
        labels: {severity: warning}
        annotations: {summary: "Error budget 10% consumed"}
      - alert: AgentDown
        expr: up{job="ai-agent"} == 0
        for: 1m
        labels: {severity: critical}
        annotations: {summary: "AI Agent instance down"}
```

```yaml
# alertmanager.yml
route:
  receiver: pagerduty
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - match: {severity: critical}
      receiver: pagerduty
      repeat_interval: 10m
    - match: {severity: warning}
      receiver: slack
      repeat_interval: 1h
receivers:
  - name: pagerduty
    pagerduty_configs: [{routing_key: "<key>", severity: '{{ .CommonLabels.severity }}'}]
  - name: slack
    slack_configs: [{api_url: "<webhook>", channel: "#ops-alerts"}]
```

---

## 9.8 Distributed Tracing Deep Dive

### Context Propagation

```python
from opentelemetry import propagate
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator

# Extract trace from incoming request
def handle_webhook(headers: dict):
    ctx = TraceContextTextMapPropagator().extract(carrier=headers)
    with tracer.start_as_current_span("webhook_handler", context=ctx) as span:
        return process()

# Inject trace into outgoing LLM call
def call_llm(prompt: str):
    carrier = {}
    TraceContextTextMapPropagator().inject(carrier=carrier)
    return requests.post("https://api.openai.com/v1/chat/completions",
        headers={"traceparent": carrier["traceparent"]},
        json={"model": "gpt-4", "messages": [{"role": "user", "content": prompt}]})
```

### Tempo TraceQL Queries

```
{resource.service.name = "ai-agent"} && {duration >= 5s}
{resource.service.name = "ai-agent"} && {status = error}
{resource.service.name = "ai-agent"} && {span.tool = "search_web"}
```

---

## 9.9 Synthetic Monitoring

Synthetic monitoring simulates user interactions to detect issues before users do.

```typescript
import { test, expect } from "@playwright/test";

test("agent responds to query", async ({ page }) => {
  await page.goto("http://localhost:3000/chat");
  await page.fill("[data-testid='chat-input']", "Weather in Tokyo?");
  await page.click("[data-testid='send-button']");
  const response = await page.waitForSelector("[data-testid='agent-response']", { timeout: 30_000 });
  expect(await response.textContent()).toBeTruthy();
});
```

```yaml
# synthetic-checks.yml
checks:
  - name: basic_query
    target: https://app.example.com/chat
    frequency: 5m
    regions: [us-east, eu-west]
    assertions:
      - type: response_time; max_ms: 30000
      - type: status_code; code: 200
      - type: body_contains; text: "(daily|forecast|temperature)"
```

---

## 🎯 Chapter 10 Exercises

### Exercise 1: Deploy the Observability Stack (30 min)
Create `docker-compose.observability.yml` with Prometheus, Loki, Tempo, Grafana, Alertmanager. Start all services and verify each endpoint returns HTTP 200.

### Exercise 2: Instrument an AI Agent (45 min)
Take any agent from a previous chapter and add OpenTelemetry instrumentation. Add 3+ custom metrics (`llm_requests_total`, `agent_actions_total`, `llm_duration_seconds`). Add span tracing around LLM calls and tool execution. Verify traces appear in Tempo.

### Exercise 3: Build a RED Dashboard (30 min)
Create a Grafana dashboard with panels for: request rate, error rate (%), latency (p50/p95/p99), and token consumption. Export the dashboard JSON.

### Exercise 4: Configure Alerting with Error Budget (30 min)
Define SLO: "LLM p95 latency < 5s over 30 days." Create Alertmanager rules for high latency (critical) and error budget burn (warning). Configure Slack webhook receiver.

---

## 📚 Chapter 10 Prompt Library

### Prompt 9.1: Observability Setup Generator
```
Act as an SRE. Generate a complete observability setup for my AI agent.
Type: [FastAPI / Next.js / LangChain]
LLM providers: [list]
Deployment: [Docker / K8s / serverless]
Generate:
1. docker-compose.yml with Prometheus + Loki + Tempo + Grafana + Alertmanager
2. OpenTelemetry instrumentation code (Python or TS)
3. Prometheus alert rules
4. Grafana dashboard JSON (RED method)
5. Alertmanager config with Slack + PagerDuty
6. Synthetic monitoring config
7. SLO/SLI definitions with error budget policy
```

### Prompt 9.2: Trace Debugger
```
Act as a Distributed Tracing Expert. Review these traces from my AI agent:
[paste trace JSON here]
Analyze:
1. Which spans have the highest duration?
2. Are there orphaned spans?
3. Is trace context propagated to LLM calls?
4. What caused any error spans?
5. Recommend 3 specific optimizations.
```

### Prompt 9.3: Runbook Generator
```
Act as an Incident Commander. Write runbooks for these AI agent failures:
1. LLM provider outage (503)
2. Token quota exhaustion
3. Agent stuck in infinite loop
4. Hallucination spike
5. Latency degradation (p95 > 10s)
For each: detection method, severity, immediate mitigation, RCA steps, long-term fix.
```

### Prompt 9.4: SLO Calculator
```
Act as a Reliability Engineer. Calculate SLOs for my AI agent.
Metrics (30d): requests=[N], failures=[N], p95=[X]s, tokens/req=[N]
Output: current SLIs, realistic SLOs, error budgets, burn rate thresholds, cost trade-off analysis.
```

---

## ✅ Chapter 10 Completion Checklist

- [ ] Grafana stack deployed and services verified
- [ ] AI agent instrumented with OpenTelemetry
- [ ] Custom metrics visible in Prometheus
- [ ] RED dashboard built
- [ ] SLOs defined with error budgets
- [ ] Alertmanager configured with 3+ rules
- [ ] Slack/PagerDuty notification working
- [ ] Distributed traces visible in Tempo
- [ ] Synthetic monitoring checks passing
- [ ] At least 3 exercises completed
- [ ] Prompts saved to personal prompt library

---

## 🔗 Next Chapter

**Chapter 11: Security Hardening** — Mitigate OWASP Top 10 vulnerabilities, implement CSP headers, rate-limit with Redis, sanitize user input, scan dependencies and secrets, run DAST scans, and prepare for SOC 2 / GDPR compliance audits.
