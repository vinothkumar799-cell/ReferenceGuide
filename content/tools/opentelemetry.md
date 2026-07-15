---
title: OpenTelemetry
category: Observability
difficulty: Advanced
---

## What it is

OpenTelemetry (OTel) is an open-source observability framework for generating, collecting, and exporting telemetry data — **traces**, **metrics**, and **logs** — from your applications. It provides a single set of APIs, SDKs, and tools that unify instrumentation across languages and frameworks.

Before OpenTelemetry, every observability vendor had its own agent and API (Jaeger, Zipkin, OpenTracing, OpenCensus, StatsD). OpenTelemetry emerged from the merger of OpenTracing and OpenCensus and has become the **industry standard** for instrumentation. The CNCF incubating project provides:

- Language-specific SDKs (Go, Java, Python, Node.js, .NET, Ruby, Rust, C++)
- Automatic instrumentation libraries for popular frameworks (Express, Spring Boot, Django, gRPC)
- A wire protocol (OTLP) for transporting telemetry to any backend
- A collector component for processing, filtering, and routing telemetry

## Why it's used in the textbook

OpenTelemetry is the foundation of the observability stack in **Chapter 9 (Observability)** . Every service in the textbook is instrumented with OpenTelemetry to produce traces and metrics. The textbook uses OTel to:

- **Instrument microservices uniformly** — all services use the same API regardless of language (Node.js, Python, Go).
- **Export to multiple backends** — traces go to Tempo, metrics to Prometheus, logs to Loki, all via the OpenTelemetry Collector.
- **Demonstrate context propagation** — show how a single request flows across service boundaries by propagating trace context via HTTP headers.
- **Enable auto-instrumentation** — zero-code instrumentation for frameworks so developers get distributed traces without modifying application code.

Without OpenTelemetry, each microservice in the textbook would need a different instrumentation library, making the observability chapter fragmented and vendor-specific.

## Key concepts explained simply

### Traces & Spans

A **trace** is a record of a single request as it travels through a distributed system. It is composed of **spans**, where each span represents a single unit of work (an HTTP request, a database query, a message queue publish).

```
Trace
├── Span: HTTP GET /users          (duration: 450ms)
│   ├── Span: auth middleware       (duration: 10ms)
│   ├── Span: SQL SELECT users     (duration: 200ms)
│   └── Span: HTTP POST /analytics (duration: 100ms)
│       └── Span: Kafka publish    (duration: 30ms)
```

Each span has:

- **Trace ID** — shared by all spans in the same trace (correlates them across services).
- **Span ID** — unique identifier for this span.
- **Parent Span ID** — links this span to its caller (creates the tree structure).
- **Attributes** — key-value metadata (HTTP method, status code, user ID).
- **Events** — timestamped annotations within a span (log messages, exceptions).
- **Status** — OK, Error, or Unset.

### Automatic Instrumentation

Automatic instrumentation uses bytecode manipulation (Java), monkey-patching (Python, Node.js), or middleware injection to capture telemetry without changing your application code.

```bash
# Node.js — run your app with the OTel auto-instrumentation
node --require '@opentelemetry/auto-instrumentations-node/register' app.js
```

```bash
# Python — use opentelemetry-instrument
opentelemetry-instrument python app.py
```

```bash
# Java — add the Java agent JVM argument
java -javaagent:opentelemetry-javaagent.jar -jar app.jar
```

Auto-instrumentation captures HTTP requests, gRPC calls, database queries, and messaging operations automatically — but it cannot capture **business logic** spans (e.g., "process payment", "send email"). For that you need manual instrumentation.

### Manual Instrumentation

Manual instrumentation gives you fine-grained control over what gets traced. You create spans explicitly in your code.

```typescript
// Node.js manual instrumentation
import { trace, Span, SpanStatusCode } from '@opentelemetry/api';

const tracer = trace.getTracer('payment-service');

export async function processPayment(orderId: string, amount: number) {
  // Create a child span
  const span = tracer.startSpan('processPayment', {
    attributes: {
      'order.id': orderId,
      'payment.amount': amount,
    },
  });

  try {
    const result = await chargePayment(orderId, amount);
    span.setStatus({ code: SpanStatusCode.OK });
    return result;
  } catch (err) {
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: (err as Error).message,
    });
    span.recordException(err as Error);
    throw err;
  } finally {
    span.end();
  }
}
```

```python
# Python manual instrumentation
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

def process_payment(order_id: str, amount: float):
    with tracer.start_as_current_span(
        "process_payment",
        attributes={"order.id": order_id, "payment.amount": amount}
    ) as span:
        try:
            result = charge_payment(order_id, amount)
            span.set_status(trace.StatusCode.OK)
            return result
        except Exception as e:
            span.set_status(trace.StatusCode.ERROR, str(e))
            span.record_exception(e)
            raise
```

### Exporters & OTLP

The **OpenTelemetry Protocol (OTLP)** is the standard wire format for sending telemetry data. Exporters convert OTel spans/metrics/logs into the OTLP format and ship them to a backend.

```typescript
// Node.js — configure OTLP exporter for traces
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-node';

const exporter = new OTLPTraceExporter({
  url: 'http://otel-collector:4318/v1/traces',
});

const provider = new NodeTracerProvider();
provider.addSpanProcessor(new BatchSpanProcessor(exporter));
provider.register();
```

```python
# Python — configure OTLP exporter
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

provider = TracerProvider()
exporter = OTLPSpanExporter(endpoint="http://otel-collector:4318/v1/traces")
provider.add_span_processor(BatchSpanProcessor(exporter))
trace.set_tracer_provider(provider)
```

### Context Propagation

**Context propagation** passes trace context across service boundaries so that spans in different services belong to the same trace. OTel uses W3C Trace Context headers (`traceparent` and `tracestate`).

```
# HTTP headers sent from Service A → Service B
traceparent: 00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01
```

Service A creates the `traceparent` header with the trace ID and parent span ID. Service B reads the header and creates child spans linked to that trace. OTel SDKs handle this automatically for HTTP and gRPC; for message queues or custom protocols you may need to propagate manually.

```typescript
// Manual propagation for a custom protocol
import { propagation } from '@opentelemetry/api';
import { W3CTraceContextPropagator } from '@opentelemetry/core';

// Inject context into outgoing message
const message = { payload: 'hello' };
propagation.inject(
  { set: (carrier, key, value) => { message.headers[key] = value; } },
  message.headers
);

// Extract context from incoming message
const extractedContext = propagation.extract(
  { get: (carrier, key) => carrier[key] },
  message.headers
);
```

### Sampling

**Sampling** controls how many traces are recorded. In high-throughput systems, recording every trace is expensive. Sampling strategies include:

- **Head-based sampling** — decide at the root span whether to record (simple but cannot adapt to interesting traces).
- **Tail-based sampling** — decide after the trace is complete (can keep all error traces, throttle success traces).
- **Probabilistic sampling** — record a fixed percentage (e.g., 10% of all traces).

```typescript
// Node.js — set sampler to 10% of traces
import { ParentBasedSampler, TraceIdRatioBasedSampler } from '@opentelemetry/sdk-trace-node';

const provider = new NodeTracerProvider({
  sampler: new ParentBasedSampler({
    root: new TraceIdRatioBasedSampler(0.1),  // 10%
  }),
});
```

### OpenTelemetry Collector

The **OTel Collector** is a vendor-agnostic proxy that receives, processes, and exports telemetry. It reduces the integration surface: applications send OTLP to the collector; the collector forwards to Tempo, Prometheus, Loki, or any other backend.

```yaml
# otel-collector-config.yaml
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
  memory_limiter:
    limit_mib: 512

exporters:
  prometheus:
    endpoint: 0.0.0.0:8889
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlp/tempo]
    metrics:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [prometheus]
```

## Basic usage example with code

### 1. Set up a Node.js service with manual instrumentation

```json
// package.json
{
  "dependencies": {
    "@opentelemetry/api": "^1.8",
    "@opentelemetry/sdk-trace-node": "^1.18",
    "@opentelemetry/exporter-trace-otlp-http": "^0.49",
    "@opentelemetry/instrumentation-http": "^0.49",
    "@opentelemetry/instrumentation-express": "^0.36",
    "@opentelemetry/resources": "^1.18",
    "@opentelemetry/semantic-conventions": "^1.22"
  }
}
```

```typescript
// tracing.ts — initializes OpenTelemetry
import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';

const provider = new NodeTracerProvider({
  resource: new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: 'api-gateway',
    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: 'production',
  }),
});

const exporter = new OTLPTraceExporter({
  url: 'http://otel-collector:4318/v1/traces',
});

provider.addSpanProcessor(new BatchSpanProcessor(exporter));
provider.register();

registerInstrumentations({
  instrumentations: [
    new HttpInstrumentation(),
    new ExpressInstrumentation(),
  ],
});
```

### 2. Instrument a custom function

```typescript
// payment.ts
import { trace, SpanStatusCode } from '@opentelemetry/api';

const tracer = trace.getTracer('payment-service');

export async function chargeCard(orderId: string, cardToken: string) {
  const span = tracer.startSpan('chargeCard', {
    attributes: {
      'order.id': orderId,
      'payment.method': 'credit_card',
    },
  });

  try {
    const result = await paymentGateway.charge(cardToken, 5000, 'USD');
    span.setStatus({ code: SpanStatusCode.OK });
    span.setAttribute('charge.id', result.id);
    return result;
  } catch (err) {
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: (err as Error).message,
    });
    span.recordException(err as Error);
    throw err;
  } finally {
    span.end();
  }
}
```

### 3. Add metrics with OpenTelemetry

```typescript
// metrics.ts
import { metrics } from '@opentelemetry/api';

const meter = metrics.getMeter('api-gateway');

const requestCounter = meter.createCounter('http.requests.total', {
  description: 'Total number of HTTP requests',
});

const latencyHistogram = meter.createHistogram('http.request.duration', {
  description: 'HTTP request duration in milliseconds',
  unit: 'ms',
});

export function recordRequest(method: string, path: string, status: number, durationMs: number) {
  requestCounter.add(1, { method, path, status_code: String(status) });
  latencyHistogram.record(durationMs, { method, path });
}
```

### 4. Run the OpenTelemetry Collector

```yaml
# docker-compose.otel.yaml
services:
  otel-collector:
    image: otel/opentelemetry-collector-contrib:latest
    ports:
      - "4317:4317"   # OTLP gRPC
      - "4318:4318"   # OTLP HTTP
      - "8889:8889"   # Prometheus metrics
    volumes:
      - ./otel-collector-config.yaml:/etc/otel/config.yaml

  tempo:
    image: grafana/tempo:latest
    ports:
      - "3200:3200"
    command: ["-config.file=/etc/tempo.yaml"]

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
```

### 5. View traces in Tempo via Grafana

With the OTel Collector forwarding traces to Tempo and Tempo configured as a data source in Grafana, you can:

- Search traces by service name, duration, or attributes.
- View flame graphs showing the full request path across services.
- Click on a slow span to see its attributes and events.
- Link from a slow trace to the corresponding logs in Loki.

## Related tools mentioned in the textbook

- **Tempo** — The primary trace backend in Chapter 9. OpenTelemetry SDKs export traces to the OTel Collector, which forwards them to Tempo for storage and querying.
- **Prometheus** — Metrics backend for the textbook. OTel metrics can be exported to Prometheus via the OTel Collector's Prometheus exporter (exposed on `:8889` and scraped by Prometheus).
- **Loki** — Log aggregation. OpenTelemetry's log signal can be shipped to Loki, or logs can be written to stdout/stderr and collected by Promtail (the Loki agent) with trace IDs included for correlation.
- **Grafana** — The visualization layer. Grafana queries Tempo, Prometheus, and Loki; OTel trace IDs in logs create clickable links from log lines to traces.
- **Docker Compose** — Used in the textbook to run the full OTel stack (collector, Tempo, Prometheus, Loki, Grafana) locally for development.
