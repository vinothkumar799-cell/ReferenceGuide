---
title: Prometheus
category: Observability
difficulty: Intermediate
---

## What It Is

Prometheus is an open-source **monitoring and alerting system** originally built at SoundCloud and now a graduated CNCF project (second to join after Kubernetes). It collects metrics from configured targets at regular intervals, stores them in a time-series database, and provides a powerful query language (PromQL) for aggregating, analysing, and alerting on that data.

Prometheus follows a **pull model**: it scrapes HTTP endpoints (`/metrics`) exposed by applications, exporters, and infrastructure components. This differs from push-based systems (like Graphite or statsd) where services send metrics to a central collector. The pull model makes Prometheus particularly well-suited for dynamic cloud environments where services come and go — Prometheus discovers targets via **service discovery** rather than static configuration.

Prometheus is typically paired with **Grafana** for dashboards, **Alertmanager** for alert routing, and **Exporters** for third-party systems (PostgreSQL, Redis, Nginx, etc.) that don't natively expose Prometheus metrics.

## Why It's Used in This Textbook

Prometheus is introduced in **Chapter 9** (Observability and Monitoring). The textbook uses it to teach:

- **The four golden signals of monitoring**: latency, traffic, errors, and saturation — each expressible as a Prometheus metric.
- **The pull model and service discovery**: how Prometheus finds and scrapes targets in a Kubernetes cluster, a Docker Compose setup, or a static list of hosts.
- **PromQL**: from simple gauge queries (`node_cpu_seconds_total`) to advanced aggregation (`rate`, `histogram_quantile`, `avg_over_time`) for building SLI/SLO dashboards.
- **Alerting rules**: converting PromQL expressions into alerts that fire via Alertmanager to PagerDuty, Slack, or email.
- **Exporters**: instrumenting applications and infrastructure using the Prometheus client libraries.

The textbook contrasts Prometheus with traditional monitoring (Nagios, Zabbix) and with alternatives like Datadog (SaaS, push-based) and InfluxDB (push-based, SQL-like query). Prometheus is chosen for its open-source nature, its native Kubernetes integration, and its ecosystem maturity.

## Key Concepts Explained Simply

### Metrics Collection Model

Prometheus collects metrics as **time series** — a stream of timestamped values belonging to the same metric and label set. Each metric has:

- A **metric name** (e.g., `http_requests_total`).
- A set of **labels** (key-value pairs like `method="GET"`, `status="200"`, `endpoint="/api/users"`).
- A **value** (a float64 number) and a **timestamp** (millisecond precision).

There are four metric types:

- **Counter** — A cumulative total that only increases (e.g., total requests, total errors). Use `rate()` or `increase()` in PromQL.
- **Gauge** — A value that can go up and down (e.g., memory usage, active connections, queue depth).
- **Histogram** — Samples observations and counts them in configurable buckets (e.g., request duration: ≤10ms, ≤50ms, ≤100ms, ≤500ms). Used for percentiles via `histogram_quantile`.
- **Summary** — Similar to histogram but calculates streaming quantiles on the client side. Less flexible than histograms; histograms are preferred for cross-service aggregation.

### PromQL Query Language

PromQL is the query language for extracting and transforming time-series data. Key functions:

- `rate(http_requests_total[5m])` — Per-second average rate over the last 5 minutes (for counters).
- `increase(http_requests_total[1h])` — Total increase over the last hour.
- `histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))` — 95th percentile latency.
- `avg_over_time(memory_usage_bytes[1h])` — Average value over a time window.
- `topk(5, by(service)(rate(http_requests_total[5m])))` — Top 5 services by request rate.

Labels are used for filtering and aggregation:

```promql
# Filter by specific label value
http_requests_total{status="500", service="order-api"}

# Aggregate by service, summing across all endpoints and methods
sum by(service) (rate(http_requests_total[5m]))
```

### Alerting Rules

Alerting rules are defined in Prometheus configuration and evaluated periodically. If the expression resolves to a non-zero value, the alert fires. Example:

```yaml
groups:
  - name: api_alerts
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m]))
          /
          sum(rate(http_requests_total[5m]))
          > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "API error rate above 5%"
```

Alerts are sent to **Alertmanager**, which handles deduplication, grouping, silencing, and routing to notification channels (PagerDuty, Slack, email, etc.).

### Service Discovery

Instead of listing every target in a static file, Prometheus integrates with service discovery mechanisms:

- **Kubernetes**: discovers pods by annotation (`prometheus.io/scrape: "true"`).
- **Consul, DNS SRV records, EC2, Azure, GCE**.
- **File-based discovery**: watch a directory of JSON/YAML target files for dynamic reconfiguration.

Example Kubernetes config:

```yaml
scrape_configs:
  - job_name: 'kubernetes-pods'
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
```

### Exporters

Exporters bridge the gap for systems that don't natively emit Prometheus metrics. Common exporters:

- **node_exporter** — System metrics (CPU, memory, disk, network) for Linux/Windows hosts.
- **postgres_exporter** — PostgreSQL database metrics (connections, replication lag, query throughput).
- **redis_exporter** — Redis metrics (memory usage, hit rate, connected clients).
- **blackbox_exporter** — Probing external endpoints (HTTP, TCP, ICMP) for availability and latency.
- **custom exporters** — Build your own with client libraries in Go, Java, Python, Ruby, Rust, or JavaScript.

### Pull Model

Prometheus scrapes targets, which means:

- **Pros**: You can detect when a target is down (no data). Backfilling is easier because Prometheus controls the collection schedule. Reduced attack surface (targets don't push data).
- **Cons**: Targets must be reachable from the Prometheus server. Prometheus must know about targets (solved by service discovery).

For short-lived jobs (batch jobs, Lambda functions), Prometheus supports a **pushgateway** — a metrics cache that jobs push to, then Prometheus scrapes the pushgateway.

## Basic Usage Example

### Adding Prometheus Metrics to a Node.js App

```javascript
const promClient = require('prom-client');
const express = require('express');

// Create a Registry
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

// Custom counter
const httpRequestsTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'status', 'endpoint'],
  registers: [register],
});

// Custom histogram
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'endpoint'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register],
});

const app = express();

app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    httpRequestsTotal.inc({
      method: req.method,
      status: res.statusCode,
      endpoint: req.route?.path || req.path,
    });
    end({ method: req.method, endpoint: req.route?.path || req.path });
  });
  next();
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.send(await register.metrics());
});

app.get('/api/orders', (req, res) => {
  res.json({ orders: [] });
});

app.listen(3000);
```

### Prometheus Configuration (`prometheus.yml`)

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - 'alerts/*.yml'

scrape_configs:
  - job_name: 'node'
    static_configs:
      - targets: ['localhost:9100']

  - job_name: 'myapp'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/metrics'

  - job_name: 'kubernetes'
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
```

### Alerting Rules (`alerts/high-latency.yml`)

```yaml
groups:
  - name: latency
    rules:
      - alert: HighRequestLatency
        expr: |
          histogram_quantile(
            0.95,
            rate(http_request_duration_seconds_bucket{job="myapp"}[5m])
          ) > 0.5
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "95th percentile latency above 500ms"
          description: "Latency is {{ $value }}s for job {{ $labels.job }}"
```

### Querying with PromQL

```promql
# Error ratio per endpoint
sum(rate(http_requests_total{status=~"5.."}[5m])) by (endpoint)
/
sum(rate(http_requests_total[5m])) by (endpoint)

# 95th percentile latency over the last 10 minutes
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[10m])) by (le, endpoint))

# Memory usage as percentage of total (requires node_exporter)
100 - (avg by(instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)

# Requests per second, grouped by service
sum by(service) (rate(http_requests_total[5m]))
```

### Running Prometheus Locally

```bash
docker run -d \
  --name prometheus \
  -p 9090:9090 \
  -v ./prometheus.yml:/etc/prometheus/prometheus.yml \
  prom/prometheus
```

### CI Integration (Verifying Metrics)

```yaml
jobs:
  metrics-check:
    runs-on: ubuntu-latest
    services:
      prometheus:
        image: prom/prometheus
        options: --volume ${{ github.workspace }}/prometheus.yml:/etc/prometheus/prometheus.yml
    steps:
      - uses: actions/checkout@v4
      - name: Wait for Prometheus
        run: sleep 10
      - name: Query metrics
        run: |
          curl -s 'http://localhost:9090/api/v1/query?query=up{job="myapp"}' \
            | jq -e '.data.result[0].value[1] == "1"'
```

## Related Tools Mentioned in the Textbook

- **Grafana** — The de facto dashboard frontend for Prometheus. The textbook covers Grafana in Chapter 9 alongside Prometheus for building SLI/SLO dashboards.
- **Alertmanager** — Handles alert deduplication, grouping, and routing. Covered alongside Prometheus alerting rules in Chapter 9.
- **Testcontainers** — Prometheus can be started inside a Testcontainers-managed container (Ch 5, 7) for integration tests that verify metrics are emitted correctly.
- **k6 / Locust** — k6 can export load test metrics to Prometheus (`k6 run --out prometheus ...`), allowing load test results to be visualised in the same Grafana dashboards as production monitoring data (Ch 11).
- **Pact** — Pact Broker metrics (verification counts, contract age) can be scraped by Prometheus to monitor the health of the contract testing ecosystem (Ch 7).
