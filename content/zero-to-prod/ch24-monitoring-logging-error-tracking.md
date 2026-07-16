---
title: Monitoring, Logging & Error Tracking
subtitle: Sentry, Prometheus, Grafana, and the ELK Stack
description: See what your app is doing in production. Catch errors as they happen with Sentry, track performance metrics with Prometheus and Grafana, and centralize logs with the ELK Stack.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapters 20-23 completed
  - Application deployed to production
learningObjectives:
  - Integrate Sentry for real-time error tracking in frontend and backend
  - Expose application metrics for Prometheus to scrape
  - Build Grafana dashboards for key metrics (request rate, error rate, latency)
  - Centralize logs using structured logging (Winston/Pino)
  - Set up alerts for critical conditions
keyConcepts:
  - "Three Pillars: Metrics, Logs, Traces"
  - Sentry Error Tracking
  - Prometheus Metrics Collection
  - Grafana Dashboards
  - Structured Logging (Winston, Pino)
  - ELK Stack (Elasticsearch, Logstash, Kibana)
  - Alerting & On-Call
---

# Chapter 24: Monitoring, Logging & Error Tracking

## 24.1 The Dashboard Analogy

Imagine driving a car with no dashboard — no speedometer, no fuel gauge, no check-engine light. You have no idea how fast you're going, when you'll run out of gas, or if the engine is about to fail.

**Monitoring** is the dashboard for your application. It tells you:

- **Are users getting errors?** (Sentry)
- **Is the server overloaded?** (Prometheus + Grafana)
- **What happened at 3 AM?** (Logs)
- **Is the database slowing down?** (Metrics)

Without monitoring, you're flying blind. Users will encounter errors, and you won't know until they email you.

**The Three Pillars of Observability:**

| Pillar | What it answers | Tool |
|--------|----------------|------|
| **Metrics** | How fast? How many? How full? | Prometheus + Grafana |
| **Logs** | What exactly happened? | ELK Stack, Loki |
| **Traces** | Where is the slowdown? | Jaeger, OpenTelemetry |

## 24.2 Sentry — Error Tracking

Sentry captures every error with full context: stack trace, user, browser, request parameters, and the sequence of events leading to the crash.

### 24.2.1 Frontend Integration (React)

```bash
npm install @sentry/react @sentry/tracing
```

```javascript
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

Sentry.init({
  dsn: 'https://your-dsn@sentry.io/project-id',
  integrations: [new BrowserTracing()],
  tracesSampleRate: 0.2,  // Sample 20% of transactions
  environment: process.env.NODE_ENV,
});

// React error boundary
function App() {
  return (
    <Sentry.ErrorBoundary fallback={<ErrorPage />}>
      <MainRoutes />
    </Sentry.ErrorBoundary>
  );
}

// Manual error reporting
try {
  riskyOperation();
} catch (error) {
  Sentry.captureException(error);
}

// Set user context for debugging
Sentry.setUser({ id: userId, email: userEmail });

// Set extra context
Sentry.setExtra('orderId', 'ORD-12345');
```

### 24.2.2 Backend Integration (Node.js)

```bash
npm install @sentry/node @sentry/tracing
```

```javascript
const Sentry = require('@sentry/node');
const { ProfilingIntegration } = require('@sentry/profiling-node');

Sentry.init({
  dsn: 'https://your-dsn@sentry.io/project-id',
  integrations: [new ProfilingIntegration()],
  tracesSampleRate: 0.2,
  environment: process.env.NODE_ENV,
});

// Express middleware
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.tracingHandler());

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await getOrders();
    res.json(orders);
  } catch (error) {
    Sentry.captureException(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handler (must be last)
app.use(Sentry.Handlers.errorHandler());
```

### 24.2.3 Sentry Features

- **Issue grouping** — Same error is grouped regardless of how many users hit it
- **Breadcrumbs** — See what the user did before the error (clicked button X, navigated to Y)
- **Releases** — Track which deploy introduced a new error
- **Alerts** — Email, Slack, PagerDuty when error count spikes

## 24.3 Prometheus — Metrics Collection

Prometheus scrapes metrics from your application at regular intervals.

### 24.3.1 Exposing Metrics (Node.js)

```bash
npm install prom-client
```

```javascript
const client = require('prom-client');

// Create a registry
const register = new client.Registry();

// Default metrics (CPU, memory, event loop lag)
client.collectDefaultMetrics({ register });

// Custom counter
const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status'],
  registers: [register],
});

// Custom histogram (latency)
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
  registers: [register],
});

// Middleware to record metrics
app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    httpRequestsTotal.inc({
      method: req.method,
      route: req.route?.path || 'unknown',
      status: res.statusCode,
    });
    end({
      method: req.method,
      route: req.route?.path || 'unknown',
      status: res.statusCode,
    });
  });
  next();
});

// Metrics endpoint (Prometheus scrapes this)
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

### 24.3.2 Prometheus Configuration

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'my-app'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/metrics'
    scrape_interval: 15s
```

## 24.4 Grafana — Dashboards

Grafana connects to Prometheus (and other data sources) to build visual dashboards.

### Key Dashboard Panels

1. **Request Rate** — `rate(http_requests_total[5m])` (requests per second)
2. **Error Rate** — `rate(http_requests_total{status=~"5.."}[5m])` (errors per second)
3. **Latency p95** — `histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))`
4. **CPU Usage** — `node_cpu_seconds_total{mode="user"}`
5. **Memory Usage** — `node_memory_MemAvailable_bytes`
6. **Event Loop Lag** — `nodejs_event_loop_lag_seconds`

### Setting Up Alerts

In Grafana, you can create alert rules:

- **High error rate** — Error rate > 1% for 5 minutes
- **High latency** — p95 latency > 2 seconds for 5 minutes
- **Service down** — No metrics for 1 minute

Alerts can notify via Slack, email, PagerDuty, or webhook.

## 24.5 Structured Logging

Don't `console.log()` in production. Use a structured logger:

### Winston

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'my-api' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

// Usage
logger.info('User registered', { userId: 42, email: 'alice@example.com' });
logger.error('Payment failed', { orderId: 'ORD-123', error: err.message });
```

### Pino (faster, lower overhead)

```javascript
const pino = require('pino');

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV !== 'production'
    ? { target: 'pino-pretty' }
    : undefined,
});

logger.info({ userId: 42 }, 'User registered');
logger.error({ err, orderId: 'ORD-123' }, 'Payment failed');
```

**Pino is 5-10x faster than Winston** and is recommended for high-throughput applications.

### Log Best Practices

- **Log JSON** — Machine-readable, queryable
- **Include context** — userId, requestId, correlationId
- **Log levels** — error, warn, info, debug
- **Don't log secrets** — No passwords, tokens, or PII
- **Each log line** should be a complete event

## 24.6 ELK Stack — Centralized Logging

When you have multiple servers, logs are scattered. The ELK Stack centralizes them:

- **Elasticsearch** — Store and search logs
- **Logstash** — Process and transform logs
- **Kibana** — Visualize and explore logs

### Simplified Setup (Docker Compose)

```yaml
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
      - ES_JAVA_OPTS=-Xms512m -Xmx512m
    ports:
      - "9200:9200"

  kibana:
    image: docker.elastic.co/kibana/kibana:8.11.0
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch

  logstash:
    image: docker.elastic.co/logstash/logstash:8.11.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    depends_on:
      - elasticsearch
```

### Lighter Alternative: Loki

If you don't need full-text search, **Grafana Loki** is a cheaper, Prometheus-inspired log system:

```yaml
services:
  loki:
    image: grafana/loki:latest
    ports:
      - "3100:3100"

  promtail:
    image: grafana/promtail:latest
    volumes:
      - ./logs:/var/log
      - ./promtail.yml:/etc/promtail/config.yml
```

## 24.7 Health Checks

Expose a `/health` endpoint for load balancers and orchestration:

```javascript
app.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'healthy', timestamp: new Date() });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: 'Database unreachable' });
  }
});
```

## 24.8 Alert Fatigue

Only alert on things that require human action. A common tier system:

| Severity | Example | Response |
|----------|---------|----------|
| **Critical** | Service down, 500 error rate > 5% | Page on-call (5 min response) |
| **Warning** | Latency > 1s, disk > 80% | Email/Slack (business hours) |
| **Info** | Deploy succeeded, new user milestone | Log only |

---

## Key Takeaways

- The three pillars of observability are metrics, logs, and traces.
- Sentry captures errors with full context — stack trace, user, browser, request params.
- Prometheus collects metrics; Grafana visualizes them on dashboards.
- Structured logging (Pino or Winston) produces machine-readable JSON logs.
- The ELK Stack or Loki centralizes logs from multiple servers.
- Health checks tell load balancers whether your service is alive.
- Alert fatigue is real — only page humans for things that need immediate action.

## Common Pitfalls

- ❌ Logging to console in production — logs are lost when the container restarts. Use a file or a log service.
- ❌ Not sampling high-cardinality metrics — labels like `userId` explode Prometheus memory.
- ❌ Alerting on everything — every alert becomes noise, and real problems get ignored.
- ❌ No health check endpoint — load balancers and orchestrators have no way to detect failures.
- ❌ Ignoring frontend errors — the user's browser can error without the server ever knowing.
- ❌ Logging sensitive data — passwords, credit cards, and SSNs end up in your log aggregation system.
