---
title: Tempo
category: Observability
difficulty: Advanced
---

## What it is

Tempo is an open-source, high-volume distributed tracing backend from Grafana Labs. It is designed to store and query **traces** at massive scale while keeping operational costs low. Unlike Jaeger or Zipkin, Tempo does not index spans by their content — it indexes only by a configurable set of fields and stores the raw span data in object storage (S3, GCS, Azure Blob, or MinIO).

Tempo's key differentiators:

- **Cheap storage** — object storage is far cheaper than Elasticsearch or dedicated trace databases.
- **TraceQL** — a powerful query language for finding traces based on span structure, attributes, and duration.
- **Seamless Grafana integration** — Tempo is a first-class Grafana data source with deep linking from metrics and logs.
- **Service graphs** — automatically derive service dependency maps from trace data.
- **Metrics from traces** — generate RED metrics (Rate, Errors, Duration) from span data without instrumenting separately for metrics.

## Why it's used in the textbook

Tempo is the trace storage and query engine in **Chapter 9 (Observability)** . The textbook uses Tempo to:

- **Store distributed traces from OpenTelemetry-instrumented services** — every microservice exports OTLP traces that flow through the OTel Collector to Tempo.
- **Query traces with TraceQL** — find slow traces, error traces, or traces matching specific attribute values.
- **Build service graphs** — visualize inter-service dependencies and identify communication patterns.
- **Derive metrics from traces** — get request rate, error rate, and latency distributions without deploying a separate metrics pipeline.
- **Correlate traces with logs and metrics** — Grafana's split-pane Explore mode links Tempo traces with Prometheus metrics and Loki logs.

Without Tempo, the textbook's observability chapter would lack the ability to trace requests across service boundaries — a critical capability for debugging microservice architectures.

## Key concepts explained simply

### Trace Storage

Tempo stores traces in **blocks** on object storage. Each block contains spans grouped by trace ID. The storage layout:

```
tempo-data/
├── single-tenant/
│   ├── <tenant>/
│   │   ├── <block-id>/
│   │   │   ├── meta.json        # Block metadata (start/end time, span count, size)
│   │   │   ├── data             # Compressed span data (Parquet format)
│   │   │   └── index            # Lookup index for trace IDs in this block
```

Blocks are flushed from ingester memory to object storage periodically and then compacted into larger blocks for efficient querying.

```yaml
# tempo.yaml — storage configuration
storage:
  trace:
    backend: s3
    s3:
      bucket: tempo-traces
      endpoint: s3.us-east-1.amazonaws.com
    block:
      block: 2GB              # Max block size before compaction
      bloom_filter_false_positive: .05
    wal:
      path: /data/tempo/wal   # Write-ahead log before flushing
```

### TraceQL Query Language

TraceQL is Tempo's query language for finding traces based on **span attributes**, **resource attributes**, **duration**, and **structural relationships**. It uses curly braces `{}` for attribute selectors and `.` for nesting.

```traceql
# Find traces where any span has status=error
{ status = error }

# Find traces with a specific HTTP route
{ span.http.route = "/api/users/{id}" }

# Find traces where a span took longer than 2 seconds
{ duration > 2s }

# Find traces with a specific service and duration range
{ resource.service.name = "api-gateway" && duration > 500ms && duration < 1s }

# Nested query — trace must have one span matching A and another matching B
{ span.http.method = "POST" } && { status = error }

# Structural query — service A calls service B
{ resource.service.name = "api-gateway" } >> { resource.service.name = "payment-service" }
```

TraceQL operators:

| Operator | Meaning | Example |
|---|---|---|
| `=` | Attribute equals | `{ span.http.method = "POST" }` |
| `!=` | Attribute not equals | `{ status != error }` |
| `>` / `<` | Duration comparison | `{ duration > 1s }` |
| `&&` | AND — both match | `{ service = "api" && status = error }` |
| `\|\|` | OR — either matches | `{ service = "api" \|\| service = "web" }` |
| `>>` | Descendant — parent then child | `{ svc="api" } >> { svc="payment" }` |
| `!` | NOT | `{ !span.http.route = "/health" }` |
| `{ }` | Unscoped — matches any span | `{ duration > 5s }` |

### Search

Tempo provides two search modes:

1. **TraceQL search** — structured query language for precise trace discovery.
2. **Tag-based search** — find traces by service name, span name, duration range, and time range (available in Grafana Explore).

In Grafana, the Tempo data source supports:

- **Search** — filter by service, span name, min/max duration, and tags.
- **TraceQL** — write custom TraceQL queries.
- **Service Graph** — view the service dependency graph.
- **Explore** — click from a trace to related logs or metrics.

### Service Graph

The **service graph** is a visual map of inter-service communication, automatically generated from trace data. Each node is a service; each edge represents requests flowing from one service to another. Edge labels show request rate and error rate.

```
[Client] ──HTTP──> [API Gateway] ──gRPC──> [User Service]
                           │
                           ├──gRPC──> [Payment Service] ──HTTP──> [External API]
                           │
                           └──gRPC──> [Notification Service] ──Kafka──> [Email Worker]
```

The service graph helps identify:

- Which services are most heavily called (hot spots).
- Which service pairs have high error rates.
- Unexpected dependencies or circular calls.

### Metrics from Traces

Tempo can generate **RED metrics** (Rate, Errors, Duration) from trace data using the **Tempo metrics generator**. This means you get:

- Request rate per service (spans/second)
- Error rate per service
- Latency histograms (p50, p95, p99) per service

...without needing to instrument your application separately for metrics. The metrics generator runs as part of the Tempo installation and exposes a Prometheus scrape endpoint.

```yaml
# tempo.yaml — metrics generator configuration
metrics_generator:
  processor:
    service_graphs:
      dimensions: [namespace, cluster]
    span_metrics:
      dimensions: [http.method, http.status_code, service.version]
  registry:
    collection_interval: 15s
  storage:
    path: /data/tempo/generator
    remote_write:
      - url: http://prometheus:9090/api/v1/write
```

Generated metrics follow the naming convention:

```
traces_span_metrics_calls_total{service="api-gateway", span_kind="SPAN_KIND_SERVER"}
traces_span_metrics_latency_bucket{service="api-gateway", le="0.1"}
traces_service_graph_request_total{client="api-gateway", server="payment-service"}
traces_service_graph_request_failed_total{client="api-gateway", server="payment-service"}
```

## Basic usage example with code

### 1. Run Tempo with Docker Compose

```yaml
# compose.yaml
services:
  tempo:
    image: grafana/tempo:latest
    ports:
      - "3200:3200"   # Tempo HTTP
      - "4317:4317"   # OTLP gRPC
      - "4318:4318"   # OTLP HTTP
    volumes:
      - ./tempo.yaml:/etc/tempo.yaml
      - tempo-data:/data/tempo
    command: -config.file=/etc/tempo.yaml

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin

  # OTel Collector to forward traces to Tempo
  otel-collector:
    image: otel/opentelemetry-collector-contrib:latest
    ports:
      - "8889:8889"
    volumes:
      - ./otel-config.yaml:/etc/otel/config.yaml

volumes:
  tempo-data:
```

### 2. Tempo configuration

```yaml
# tempo.yaml
server:
  http_listen_port: 3200

distributor:
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318

ingester:
  lifecycler:
    ring:
      kvstore:
        store: inmemory
  max_block_duration: 5m

compactor:
  compaction:
    compacted_block_retention: 24h

storage:
  trace:
    backend: local
    local:
      path: /data/tempo/blocks
    wal:
      path: /data/tempo/wal
    block:
      bloom_filter_false_positive: .05

metrics_generator:
  processor:
    service_graphs: {}
    span_metrics: {}
  registry:
    collection_interval: 10s
  storage:
    path: /data/tempo/generator

overrides:
  defaults:
    metrics_generator:
      processors: [service-graphs, span-metrics]
```

### 3. OTel Collector configuration to forward traces

```yaml
# otel-config.yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch:
    timeout: 1s
    send_batch_size: 1024

exporters:
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp/tempo]
```

### 4. Send a trace from a Node.js app (via OTel)

```typescript
// app.js (uses tracing.ts from OpenTelemetry tool page)
import { trace, SpanStatusCode } from '@opentelemetry/api';

const tracer = trace.getTracer('user-service');

app.get('/users/:id', async (req, res) => {
  const span = tracer.startSpan('GET /users/:id', {
    attributes: {
      'http.method': 'GET',
      'http.route': '/users/:id',
      'user.id': req.params.id,
    },
  });

  try {
    const user = await db.users.findById(req.params.id);
    span.setAttribute('db.query', 'SELECT * FROM users WHERE id = ?');
    res.json(user);
    span.setStatus({ code: SpanStatusCode.OK });
  } catch (err) {
    span.setStatus({ code: SpanStatusCode.ERROR, message: (err as Error).message });
    span.recordException(err as Error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    span.end();
  }
});
```

### 5. Query traces in Grafana

After adding Tempo as a Grafana data source (URL: `http://tempo:3200`):

**Search by service:**
- Go to **Explore** > select **Tempo** data source.
- In **Search** tab, select `user-service` as the service name.
- Set min duration to `100ms` to find slow traces.
- Click **Run query**.

**TraceQL query:**
- In the **TraceQL** tab, enter:
  ```
  { resource.service.name = "user-service" && duration > 500ms }
  ```
- Click **Run query**.

**Service graph:**
- Create a new dashboard, add a **Service Graph** panel (requires Tempo data source with metrics generator enabled).
- The panel renders the dependency map automatically.

### 6. Common TraceQL queries

```traceql
# All traces with errors in the last hour
{ status = error }

# Slow database queries (> 1s)
{ span.db.statement =~ "SELECT.*" && duration > 1s }

# Payment service failures
{ resource.service.name = "payment-service" && status = error }

# Trace that went through both gateway and payment
{ resource.service.name = "api-gateway" } >> { resource.service.name = "payment-service" }

# High latency requests to a specific route
{ span.http.route = "/api/checkout" && duration > 2s }

# Traces with a specific attribute value
{ "order.id" = "ORD-1234" }
```

## Related tools mentioned in the textbook

- **OpenTelemetry** — The instrumentation framework that produces the traces ingested by Tempo. Every microservice in Chapter 9 uses OTel SDKs to generate traces exported via OTLP.
- **Grafana** — The primary UI for querying Tempo traces. Grafana's Explore mode supports Tempo search, TraceQL, and service graph visualization.
- **Loki** — Log aggregation. Tempo trace IDs can be embedded in log lines, allowing Grafana to link from a trace to related logs and vice versa.
- **Prometheus** — The Tempo metrics generator exposes Prometheus-format metrics derived from traces (RED metrics). Prometheus scrapes these for long-term metric storage.
- **OpenTelemetry Collector** — Routes traces from instrumented services to Tempo. The OTel Collector handles batching, filtering, and multi-tenancy before forwarding to Tempo.
- **Kubernetes** — Tempo deploys onto the Kubernetes cluster provisioned in Chapter 8, with object storage (S3) for trace persistence.
