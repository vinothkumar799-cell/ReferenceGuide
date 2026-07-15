---
title: Loki
category: Observability
difficulty: Intermediate
---

## What it is

Loki is a horizontally-scalable, highly-available log aggregation system inspired by Prometheus. Unlike traditional log management systems (ELK Stack, Splunk) that index the full text of log lines, Loki indexes only **labels** (metadata) and stores the log content in compressed chunks. This makes Loki:

- **Cheaper to operate** — lower storage costs because it avoids full-text indexing.
- **Faster to ingest** — no indexing overhead per log line.
- **Tightly integrated with Prometheus** — uses the same label-based data model and Grafana as the primary UI.

Loki pairs with **Promtail** (the log shipping agent) and **Grafana** (the query/visualization UI) to form the "PLG" stack — the log-focused sibling of the Prometheus monitoring stack.

## Why it's used in the textbook

Loki is the log storage backend in **Chapter 9 (Observability)** . The textbook uses Loki to:

- **Aggregate logs from all microservices** — Promtail runs as a DaemonSet on Kubernetes, collecting container logs and shipping them to Loki.
- **Correlate logs with metrics** — Grafana panels can link from a Prometheus metrics spike directly to the corresponding Loki log lines.
- **Query logs with Prometheus-style syntax** — LogQL lets developers who already know PromQL query logs without learning a new language.
- **Reduce storage costs** — the textbook's sample application generates gigabytes of logs; Loki's label-based indexing keeps storage affordable.

Every HTTP request, error, and background job in the textbook's microservices produces a log line that ends up in Loki.

## Key concepts explained simply

### Log Aggregation

Log aggregation collects log lines from multiple sources (containers, applications, system daemons) into a centralized store. Instead of SSH-ing into individual servers and grepping log files, you query the aggregated store.

Loki's approach is:

1. **Promtail** discovers log files, attaches labels (pod name, namespace, container name), and pushes them to Loki.
2. **Loki** compresses and stores the log content in chunks, indexed only by the labels.
3. **Grafana** queries Loki via LogQL and renders the results as log panels, tables, or graphs.

```bash
# Sample log line with labels
{app="api-gateway", env="production", pod="api-gateway-7d8f9c"}
2024-03-15T10:30:00Z [INFO] POST /users — 200 OK — 45ms
```

### LogQL Query Language

LogQL is Loki's query language, designed to be familiar to Prometheus users. It has two types of queries:

- **Log queries** — return the raw log lines matching a label selector.
- **Metric queries** — aggregate log data into time series (e.g., error rate per second).

```
# Log query — find all error logs for the api-gateway in production
{app="api-gateway", env="production"} |= "ERROR"

# Log query with regex filter
{app="api-gateway"} |~ "status=(5[0-9]{2})"

# Metric query — count error logs per minute
rate({app="api-gateway"} |= "ERROR" [5m])

# Metric query — count logs by status code
sum by (status) (rate({app="api-gateway"} | pattern "<method> <path> <status> <duration>ms" [5m]))
```

LogQL operators and functions:

| Operator | Meaning | Example |
|---|---|---|
| `\|=` | Line contains string | `{app="api"} \|= "ERROR"` |
| `\|~` | Line matches regex | `{app="api"} \|~ "4[0-9]{2}"` |
| `!=` | Line does not contain | `{app="api"} != "health"` |
| `!~` | Line does not match regex | `{app="api"} !~ "DEBUG\|TRACE"` |
| `\| pattern` | Parse structured logs | `\| pattern "<method> <path> <status>"` |
| `\| json` | Parse JSON logs | `\| json` |
| `rate()` | Count per second | `rate({app="api"} [5m])` |
| `sum by()` | Aggregate by labels | `sum by (pod) rate(...)`|

### Label Indexing

Labels are key-value pairs attached to every log stream. Loki indexes only the labels, not the log content. This is the key difference from Elasticsearch:

```
# Elasticsearch: indexes every word in the log line (expensive)
# Loki: indexes only the labels (cheap)

# Labels attached by Promtail:
{job="api-server", namespace="production", pod="api-7d8f9c", container="api"}
```

Design your labels carefully:

- **Good labels** — `namespace`, `service`, `pod`, `container`, `environment` (high-cardinality labels like `pod` are acceptable because Loki handles up to millions of streams).
- **Bad labels** — `request_id`, `user_id`, `trace_id` (put these in the log content and use `|=` or `|~` filters instead).

### Promtail Agent

Promtail is the log collector that ships logs to Loki. It runs on every node (as a DaemonSet in Kubernetes) and:

- Discovers log files from configured paths.
- Attaches labels based on file path, Kubernetes metadata, or custom rules.
- Uses the same service discovery mechanism as Prometheus (`relabel_configs`).

```yaml
# promtail-config.yaml
scrape_configs:
  - job_name: kubernetes-pods
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_label_app]
        target_label: app
      - source_labels: [__meta_kubernetes_namespace]
        target_label: namespace
      - source_labels: [__meta_kubernetes_pod_name]
        target_label: pod
      - source_labels: [__meta_kubernetes_pod_container_name]
        target_label: container
    pipeline_stages:
      - regex:
          expression: "^(?P<timestamp>\\S+) \\[(?P<level>\\S+)\\] (?P<message>.*)"
      - labels:
          level:
```

### Storage (boltdb-shipper)

Loki originally used separate BoltDB (index) and object store (chunks). The **boltdb-shipper** (now the default mode) stores indexes in the same object store as chunks, simplifying operations:

```
# Loki storage configuration (boltdb-shipper mode)
storage_config:
  boltdb_shipper:
    active_index_directory: /data/loki/index
    shared_store: s3
    cache_location: /data/loki/cache
  aws:
    s3: s3://my-bucket/loki/
    region: us-east-1
```

Loki can store data on local filesystem (for development), S3, GCS, Azure Blob Storage, or MinIO.

### Log-to-Trace Correlation

Loki can correlate log lines with traces in Tempo by including trace IDs in logs. When a log line contains a `traceID` field, Grafana renders a clickable link that opens the trace in Tempo.

```json
// Structured JSON log with trace ID
{"level": "error", "message": "payment failed", "traceID": "abc123...", "duration": 534}
```

```logql
// Find all logs for a specific trace
{app="payment-service"} |= "abc123..."
```

## Basic usage example with code

### 1. Run Loki with Docker Compose

```yaml
# compose.yaml
services:
  loki:
    image: grafana/loki:latest
    ports:
      - "3100:3100"
    volumes:
      - ./loki-config.yaml:/etc/loki/local-config.yaml
    command: -config.file=/etc/loki/local-config.yaml

  promtail:
    image: grafana/promtail:latest
    volumes:
      - ./promtail-config.yaml:/etc/promtail/config.yaml
      - /var/log:/var/log
    command: -config.file=/etc/promtail/config.yaml

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

### 2. Loki configuration

```yaml
# loki-config.yaml
auth_enabled: false

server:
  http_listen_port: 3100

storage_config:
  boltdb_shipper:
    active_index_directory: /data/loki/index
    cache_location: /data/loki/cache
    shared_store: filesystem
  filesystem:
    directory: /data/loki/chunks

compactor:
  working_directory: /data/loki/compactor

limits_config:
  reject_old_samples: true
  reject_old_samples_max_age: 168h
```

### 3. Promtail configuration

```yaml
# promtail-config.yaml
clients:
  - url: http://loki:3100/loki/api/v1/push

scrape_configs:
  - job_name: application-logs
    static_configs:
      - targets: [localhost]
        labels:
          job: myapp
          __path__: /var/log/*.log
    pipeline_stages:
      - regex:
          expression: "^(?P<timestamp>\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z) \\[(?P<level>\\w+)\\] (?P<message>.*)"
      - labels:
          level:
```

### 4. Generate structured logs from a Node.js app

```typescript
// logger.ts
export function log(level: string, message: string, meta: Record<string, unknown> = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: 'api-gateway',
    ...meta,
    message,
  };
  // Write to stdout in JSON format — Promtail will pick it up
  console.log(JSON.stringify(entry));
}

log('error', 'Payment gateway timeout', {
  orderId: 'ORD-1234',
  traceID: 'abc123def456',
  durationMs: 5000,
});
```

### 5. Query logs in Grafana

Add Loki as a data source in Grafana (URL: `http://loki:3100`), then use Explore mode to run LogQL queries:

```
# Show all logs from the api-gateway
{service="api-gateway"}

# Show only errors in the last hour
{service="api-gateway"} |= "error" | json

# Error rate per minute
rate({service="api-gateway"} |= "error" [5m])

# Top 5 pods by log volume
topk(5, sum by (pod) (rate({service="api-gateway"}[5m])))

# Parse structured JSON and filter by status code
{service="api-gateway"} | json | status_code >= 500

# Filter logs containing a specific trace ID
{service="payment-service"} |= "abc123def456"
```

### 6. Create a Grafana log panel

In a Grafana dashboard, add a **Logs** panel with the query:

```
{service="api-gateway"} |= "error"
```

For a graph of error rates, use a **Time series** panel with:

```logql
sum by (service) (rate({service="api-gateway"} |= "error" [5m]))
```

## Related tools mentioned in the textbook

- **Prometheus** — Loki's data model and query language (LogQL) are directly inspired by Prometheus. The textbook teaches PromQL first, then introduces LogQL as a natural extension.
- **Grafana** — The primary UI for querying and visualizing Loki logs. Every Loki query in the textbook runs in Grafana's Explore mode or dashboard panels.
- **Tempo** — Loki can include trace IDs in log lines, enabling click-through from a log line to the full trace in Tempo. The textbook demonstrates this correlation pattern extensively.
- **Promtail** — The log shipping agent that discovers, labels, and pushes logs to Loki. Promtail is Loki's equivalent of Prometheus's node_exporter.
- **Kubernetes** — Promtail runs as a DaemonSet on Kubernetes clusters (Chapter 8) to collect logs from every pod. The textbook's sample app deploys onto EKS with Promtail pre-configured.
- **OpenTelemetry** — OpenTelemetry's log signal can export directly to Loki, or logs can be written to stdout and collected by Promtail with OTel trace IDs included for correlation.
