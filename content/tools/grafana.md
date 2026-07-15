---
title: Grafana
category: Observability
difficulty: Intermediate
---

## What it is

Grafana is an open-source analytics and monitoring platform that lets you query, visualize, alert on, and understand your metrics, logs, and traces — all in one place. It connects to dozens of data sources (Prometheus, Loki, Tempo, InfluxDB, CloudWatch, and more) and renders them as interactive dashboards.

Grafana is the **visualization layer** of the modern observability stack. While Prometheus stores metrics, Loki stores logs, and Tempo stores traces, Grafana provides a unified UI where you can correlate all three signal types, set up alerting rules, and share dashboards with your team.

## Why it's used in the textbook

Grafana is the central visualization tool in **Chapter 9 (Observability)** . The textbook uses Grafana to:

- **Unify metrics, logs, and traces** — a single pane of glass for the full observability picture, rather than switching between separate tools.
- **Build real-time dashboards** — for application latency, error rates, request volume, and saturation (the "four golden signals").
- **Configure alerting** — send Slack/PagerDuty notifications when error rates exceed thresholds or when a service becomes unhealthy.
- **Explore traces with Tempo** — drill from a slow dashboard panel into individual trace spans to pinpoint the root cause.
- **Correlate logs with metrics** — click from a Prometheus metrics panel directly into related Loki log lines for the same time range.

Every microservice deployed in the textbook's Chapter 8 infrastructure ships metrics and logs that end up in Grafana dashboards.

## Key concepts explained simply

### Dashboards & Panels

A **dashboard** is a collection of visualizations (panels) arranged on a grid. Each panel queries one or more data sources and renders the result as a graph, table, gauge, stat, heatmap, or log view.

```json
// A simple dashboard JSON snippet (exported from Grafana)
{
  "title": "API Performance",
  "panels": [
    {
      "title": "Request Latency p99",
      "type": "timeseries",
      "datasource": "Prometheus",
      "targets": [
        {
          "expr": "histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m]))"
        }
      ]
    }
  ]
}
```

### Data Sources

A **data source** is a configured connection to a backend that stores time-series data. Grafana does not store data itself — it fetches and visualizes it on demand.

Common data sources covered in Chapter 9:

| Data Source | Signal Type | Query Language | Purpose |
|---|---|---|---|
| Prometheus | Metrics | PromQL | CPU, memory, request rates, error budgets |
| Loki | Logs | LogQL | Application logs, structured error messages |
| Tempo | Traces | TraceQL | Distributed trace exploration |
| Elasticsearch | Logs | Lucene | Legacy log aggregation |

Add a data source via **Configuration > Data Sources > Add data source**, then enter the URL (e.g., `http://prometheus:9090`).

```bash
# Grafana provisioning — data sources can be defined declaratively
# /etc/grafana/provisioning/datasources/prometheus.yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    url: http://prometheus:9090
    access: proxy
    isDefault: true
```

### Alerting

Grafana Alerting evaluates PromQL or LogQL expressions on a schedule and fires notifications when conditions are met. Alerts can route to Slack, PagerDuty, email, webhooks, or any other contact point.

```yaml
# Alert rule (provisioned via YAML)
groups:
  - name: api-alerts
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
          summary: "Error rate above 5% for 5 minutes"
```

Key alerting concepts:

- **Contact points** — where notifications go (Slack channel, PagerDuty service, email).
- **Notification policies** — routing rules that map alert labels to contact points.
- **Silences** — temporarily mute alerts during maintenance windows.
- **Alert rules** — evaluated every 10–60 seconds depending on the group interval.

### Annotations

**Annotations** mark events on dashboard graphs — deployments, config changes, or incident start/end times. When you deploy a new version, Grafana can automatically add a vertical line annotation so you can see if latency or errors spiked right after the release.

```bash
# Add an annotation via HTTP API
curl -X POST http://grafana:3000/api/annotations \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dashboardUID": "abc123",
    "panelId": 2,
    "time": 1700000000000,
    "text": "Deploy v2.1.0"
  }'
```

### Variables

**Variables** make dashboards interactive. Instead of hardcoding a service name or environment, you define a template variable that users can switch via a dropdown.

```yaml
# Dashboard JSON — variable definition
"templating": {
  "list": [
    {
      "name": "service",
      "type": "query",
      "query": "label_values(up, service)"
    },
    {
      "name": "env",
      "type": "custom",
      "options": ["production", "staging", "development"]
    }
  ]
}
```

Use variables in panel queries with `$variable` syntax:

```promql
rate(http_requests_total{service="$service", env="$env"}[5m])
```

### Explore Mode

**Explore** is an ad-hoc query interface for digging into data without creating a dashboard. It supports split-pane views — query Prometheus on the left and Loki on the right simultaneously, then correlate findings.

## Basic usage example with code

### 1. Run Grafana with Docker

```yaml
# compose.yaml
services:
  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana-data:/var/lib/grafana
      - ./provisioning:/etc/grafana/provisioning

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml

volumes:
  grafana-data:
```

```bash
docker compose up -d
# Open http://localhost:3000 (admin/admin)
```

### 2. Add Prometheus as a data source

```yaml
# provisioning/datasources/prometheus.yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    url: http://prometheus:9090
    access: proxy
    isDefault: true
```

### 3. Create a dashboard via provisioning

```yaml
# provisioning/dashboards/api-overview.yaml
apiVersion: 1
providers:
  - name: "Default"
    orgId: 1
    folder: "Services"
    type: file
    options:
      path: /etc/grafana/dashboards
```

```json
# /etc/grafana/dashboards/api-overview.json
{
  "title": "API Overview",
  "tags": ["api", "production"],
  "panels": [
    {
      "title": "Requests per second",
      "type": "timeseries",
      "datasource": "Prometheus",
      "fieldConfig": { "defaults": { "unit": "reqps" } },
      "targets": [
        {
          "expr": "sum(rate(http_requests_total[5m]))",
          "legendFormat": "Total"
        }
      ]
    },
    {
      "title": "p99 Latency",
      "type": "timeseries",
      "datasource": "Prometheus",
      "fieldConfig": { "defaults": { "unit": "s" } },
      "targets": [
        {
          "expr": "histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))",
          "legendFormat": "p99"
        }
      ]
    },
    {
      "title": "Error Rate",
      "type": "timeseries",
      "datasource": "Prometheus",
      "targets": [
        {
          "expr": "sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m])) * 100",
          "legendFormat": "Error %"
        }
      ]
    }
  ]
}
```

### 4. Set up alerting

```yaml
# provisioning/alerts/error-rate.yaml
groups:
  - name: production-alerts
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
          team: backend
        annotations:
          summary: "Error rate exceeded 5%"
```

### 5. Link Tempo traces from a panel

Add Tempo as a data source and use the **Trace to logs** feature: click a data point on a Prometheus graph and jump to the corresponding trace in Tempo or log lines in Loki for the same time window.

```yaml
# Data source configuration for Tempo
apiVersion: 1
datasources:
  - name: Tempo
    type: tempo
    url: http://tempo:3200
    access: proxy
```

### 6. Common PromQL queries for Grafana panels

```promql
# CPU usage by pod
sum(rate(container_cpu_usage_seconds_total{namespace="production"}[5m])) by (pod)

# Memory usage
sum(container_memory_working_set_bytes{namespace="production"}) by (pod)

# Request duration histogram (p50, p95, p99)
histogram_quantile(0.50, rate(http_request_duration_seconds_bucket[5m]))
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))
histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m]))

# Uptime check (1 = up, 0 = down)
up{job="api-server"}
```

## Related tools mentioned in the textbook

- **Prometheus** — The primary metrics data source for Grafana. Prometheus scrapes metrics from instrumented services; Grafana visualizes them. Covered in depth in Chapter 9.
- **Loki** — Log aggregation system that pairs with Grafana as its log data source. Grafana's Explore mode can show Loki logs alongside Prometheus metrics.
- **Tempo** — Distributed tracing backend. Grafana provides a Tempo data source for querying traces and a split-pane Explore view for trace-to-log and log-to-trace correlation.
- **Alertmanager** — While Grafana has built-in alerting, the Prometheus ecosystem also uses Alertmanager. Grafana can read alerts from Alertmanager and display them on dashboards.
- **Kubernetes** — Most Grafana deployments in production run on Kubernetes. Chapter 8 covers deploying Grafana with Helm into an EKS cluster.
- **Terraform** — The Grafana provider for Terraform allows provisioning dashboards, data sources, and alert rules as code alongside the rest of the infrastructure.
