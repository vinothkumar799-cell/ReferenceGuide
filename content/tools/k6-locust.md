---
title: k6 / Locust
category: Testing
difficulty: Intermediate
---

## What It Is

k6 (Grafana) and Locust (Python) are open-source **load testing** tools that simulate concurrent user traffic against web applications, APIs, and microservices. Both tools enable engineers to define user behaviour in code (JavaScript for k6, Python for Locust), execute tests at scale, and collect real-time metrics like response times, error rates, and throughput.

- **k6** — Scripts are written in JavaScript (ES6+). It runs as a single binary, requires no runtime dependencies, and integrates natively with Grafana Cloud for metric visualisation. k6 focuses on high performance (single instance can generate tens of thousands of virtual users).
- **Locust** — Scripts are written in Python and define user behaviour as coroutines. Each virtual user runs independently inside a lightweight greenlet. Locust provides a real-time web UI where you can start, stop, and adjust load on the fly without restarting the test.

Both tools support **scenarios** (different user profiles with different behaviour), **thresholds** (pass/fail criteria), and **custom metrics** beyond the built-in HTTP metrics.

## Why It's Used in This Textbook

k6 and Locust are the primary tools in **Chapter 11** (Performance and Load Testing). The textbook covers both to accommodate teams with different language preferences while teaching the same core concepts:

- **Load testing types**: smoke (sanity check), stress (find the breaking point), spike (sudden traffic surge), soak (long-duration stability).
- **Scenario-based testing**: defining multiple user journeys (e.g. "browsing user" vs. "checkout user") in a single test.
- **Thresholds and SLIs**: converting business requirements (e.g. "99% of requests under 500ms") into automated pass/fail gates in CI.
- **Custom metrics**: measuring business-specific outcomes (e.g. "checkout completion rate") alongside system metrics.

The textbook compares k6 and Locust to show that load testing principles are language-agnostic and that choosing between them depends on team expertise and ecosystem requirements.

## Key Concepts Explained Simply

### Load Testing Types

- **Smoke Test** — A minimal-load test (1-5 VUs) run to verify the test script works and the system responds before escalating. Runs for 1-3 minutes.
- **Stress Test** — Gradually increases load until the system degrades or fails. Identifies the breaking point and determines how the system fails (graceful degradation vs. crash).
- **Spike Test** — Sudden, massive increase in load (e.g., 10× normal traffic in seconds). Validates auto-scaling and queuing mechanisms.
- **Soak Test** — Sustained moderate load over hours or days. Detects memory leaks, connection pool exhaustion, and gradual performance degradation.

### Scenarios

A scenario is a self-contained execution plan with its own duration, virtual user count, and ramp-up pattern. This lets you model realistic traffic mixes. For example, a single k6 script can define:

- Scenario A: 80% of traffic — browsing users ramped up over 1 minute, running for 5 minutes.
- Scenario B: 20% of traffic — checkout users ramped up over 30 seconds, running for 5 minutes.

Scenarios run concurrently, mimicking heterogeneous real-world traffic.

### Thresholds

Thresholds are pass/fail conditions expressed as boolean expressions over built-in or custom metrics. If a threshold is violated, k6 or Locust exits with a non-zero code, making them usable as CI gates.

Examples:

- `http_req_duration{type:html} < 500` — 95th percentile HTML response time must stay under 500ms.
- `http_req_failed < 0.01` — Error rate must stay below 1%.
- Custom: `my_checkout_rate > 0.95` — Checkout success rate must exceed 95%.

### Custom Metrics

Both tools allow you to define custom metrics:

- **Trend** — A collection of values (latency, payload size).
- **Counter** — A cumulative count (e.g., number of checkout completions).
- **Gauge** — A single value (e.g., current queue depth).
- **Rate** — A ratio of successes to total attempts (e.g., checkout completion rate).

These metrics can be tagged with labels (e.g., endpoint, user type, region) for fine-grained analysis.

### k6 Cloud / Grafana Cloud

k6 Cloud provides distributed load generation from multiple geographic regions, real-time dashboards, and historical result storage. It integrates with Grafana Cloud so load test results sit alongside application metrics, traces, and logs. The textbook uses k6 Cloud examples when demonstrating large-scale tests beyond a single machine's capacity.

## Basic Usage Example

### k6 Script

```javascript
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const checkoutRate = new Rate('checkout_success_rate');
const checkoutDuration = new Trend('checkout_duration');

export const options = {
  scenarios: {
    browsing: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 50 },
        { duration: '3m', target: 50 },
        { duration: '30s', target: 0 },
      ],
      tags: { user_type: 'browser' },
    },
    checkout: {
      executor: 'constant-vus',
      vus: 10,
      duration: '4m30s',
      startTime: '30s',
      tags: { user_type: 'checkout' },
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    checkout_success_rate: ['rate>0.95'],
  },
};

export default function () {
  group('browse products', () => {
    const res = http.get('https://api.example.com/products');
    check(res, { 'products returned 200': (r) => r.status === 200 });
    sleep(Math.random() * 3 + 1);
  });

  group('checkout', () => {
    const start = Date.now();

    const payload = JSON.stringify({
      productId: 'PROD-123',
      quantity: 2,
    });
    const res = http.post('https://api.example.com/checkout', payload, {
      headers: { 'Content-Type': 'application/json' },
    });

    const success = check(res, {
      'checkout returned 201': (r) => r.status === 201,
      'response has orderId': (r) => r.json('orderId') !== undefined,
    });
    checkoutRate.add(success);
    checkoutDuration.add(Date.now() - start);

    sleep(Math.random() * 5 + 2);
  });
}
```

### Running k6

```bash
k6 run --vus 100 --duration 5m checkout-test.js
k6 run --out json=results.json checkout-test.js  # export results
k6 run --out cloud checkout-test.js               # run on k6 Cloud
```

### Locust Script (equivalent)

```python
from locust import HttpUser, task, between, events
from locust.runners import STATE_STOPPING, STATE_STOPPED
import gevent

checkout_successes = 0
checkout_total = 0

class WebsiteUser(HttpUser):
    wait_time = between(1, 4)

    @task(8)
    def browse_products(self):
        with self.client.get("/products", catch_response=True) as resp:
            if resp.status_code != 200:
                resp.failure("Products page failed")
        self.wait()

    @task(2)
    def checkout(self):
        global checkout_successes, checkout_total
        checkout_total += 1
        with self.client.post(
            "/checkout",
            json={"productId": "PROD-123", "quantity": 2},
            catch_response=True,
        ) as resp:
            if resp.status_code == 201 and resp.js.get("orderId"):
                checkout_successes += 1
                resp.success()
            else:
                resp.failure("Checkout failed")
        self.wait()

@events.quitting.add_listener
def report_rate(environment, **kw):
    if checkout_total > 0:
        rate = checkout_successes / checkout_total
        print(f"Checkout success rate: {rate:.2%}")
        if rate < 0.95:
            environment.process_exit_code = 1
```

### Running Locust

```bash
locust -f checkout-test.py --headless -u 100 -r 10 --run-time 5m
locust -f checkout-test.py --web-port 8089  # web UI mode
```

### CI Integration (k6)

```yaml
jobs:
  load-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run k6 test
        uses: grafana/k6-action@v0.3.0
        with:
          filename: checkout-test.js
          flags: --out json=results.json
      - name: Upload results
        uses: actions/upload-artifact@v4
        with:
          name: k6-results
          path: results.json
```

## Related Tools Mentioned in the Textbook

- **Playwright** — Functional correctness is validated by Playwright (Ch 6, 7); k6 validates performance. Both run in CI to ensure changes don't break behaviour or degrade speed.
- **Testcontainers** — Before running a load test, Testcontainers (Ch 5, 7) can spin up a fresh test environment so load testing doesn't interfere with shared staging infrastructure.
- **Prometheus** — k6 can output metrics to Prometheus via the `k6 --out prometheus` option (Ch 9), allowing load test results to be visualised alongside production metrics in Grafana dashboards.
- **Pact** — Pact (Ch 7) ensures services are contract-compatible before k6 runs load tests against them, preventing wasted testing on incompatible deployments.
