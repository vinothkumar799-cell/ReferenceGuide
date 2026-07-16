---
title: Error Handling & Resilience
subtitle: Retry, circuit breakers, bulkheads, and graceful degradation
description: Systems fail. Design for it. Learn retry patterns with exponential backoff, circuit breakers, bulkheads, graceful degradation, React error boundaries, and centralized error tracking.
estimatedTime: "3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-6 completed
  - Backend & frontend basics
learningObjectives:
  - Implement retry patterns with exponential backoff and jitter
  - Build a circuit breaker with half-open/closed/open states
  - Apply the bulkhead pattern to isolate failure domains
  - Design graceful degradation strategies for degraded UX
  - Use React Error Boundaries to catch render failures
  - Set up centralized error tracking
keyConcepts:
  - Error vs Exception
  - Retry with Backoff & Jitter
  - Circuit Breaker Pattern
  - Bulkhead Pattern
  - Graceful Degradation
  - React Error Boundaries
  - Fallback UI Patterns
  - Centralized Error Tracking
---

## The Difference Between Errors and Exceptions

In software, not all failures are equal. An **error** represents a problem that cannot be recovered from — running out of memory, a missing database file, a null dereference. An **exception** represents an unexpected condition that _can_ be handled — a network timeout, a validation failure, a missing record.

Your job as a resilient engineer is to:

1. **Fail fast** — detect errors at the earliest possible moment
2. **Handle exceptions** — recover gracefully when things go wrong
3. **Isolate failures** — prevent one component's failure from cascading
4. **Degrade gracefully** — provide partial functionality when full functionality is unavailable

## Retry Patterns

The simplest resilience pattern: if something fails, try again.

### Naive Retry (Don't Do This)

```typescript
async function fetchData(): Promise<Data> {
  try {
    return await api.get('/data');
  } catch {
    return await api.get('/data'); // immediate retry — floods the server
  }
}
```

Immediate retries amplify load on an already-struggling system. Always use **backoff**.

### Exponential Backoff with Jitter

```typescript
async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  options: { maxRetries?: number; baseDelay?: number; maxDelay?: number } = {}
): Promise<T> {
  const { maxRetries = 3, baseDelay = 1000, maxDelay = 30000 } = options;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) throw error;

      // Exponential backoff: 1s, 2s, 4s, 8s...
      const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
      // Add jitter: randomize within 0-100% of delay
      const jitter = Math.random() * delay;
      await new Promise((resolve) => setTimeout(resolve, delay + jitter));
    }
  }

  throw new Error('Unreachable');
}

// Usage
const data = await fetchWithRetry(() => api.get('/data'));
```

**Key rules:**
- Always add jitter to prevent thundering herd
- Cap the maximum delay
- Only retry on **retryable** errors (network timeouts, 429, 503) — never on 4xx client errors
- Log each retry attempt for observability

### Which HTTP Status Codes Are Retryable?

| Status | Retry? | Reason |
|--------|--------|--------|
| 408 Request Timeout | Yes | Transient network issue |
| 429 Too Many Requests | Yes | Obey `Retry-After` header |
| 500 Internal Server Error | Maybe | Could be transient or permanent |
| 502 Bad Gateway | Yes | Upstream issue, retry is safe |
| 503 Service Unavailable | Yes | Server overloaded, honor backoff |
| 504 Gateway Timeout | Yes | Upstream timeout |

Never retry on 4xx errors (400, 401, 403, 404, 422) — the client must fix the request.

## Circuit Breaker Pattern

A circuit breaker prevents your application from repeatedly calling a failing service, giving it time to recover.

### States

```
Closed ──→ Open ──→ Half-Open ──→ Closed (or back to Open)
  │                                      │
  └── (failure threshold exceeded)       └── (success = reset,
       requests fail fast)                    failure = back to Open)
```

### Implementation

```typescript
interface CircuitBreakerOptions {
  failureThreshold: number;    // failures before opening
  successThreshold: number;    // successes before closing
  timeout: number;             // ms to wait before half-open
}

class CircuitBreaker {
  private state: 'closed' | 'open' | 'half-open' = 'closed';
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime = 0;

  constructor(private options: CircuitBreakerOptions) {}

  async call<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      const elapsed = Date.now() - this.lastFailureTime;
      if (elapsed >= this.options.timeout) {
        this.state = 'half-open';
      } else {
        throw new Error('Circuit breaker is open');
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess() {
    if (this.state === 'half-open') {
      this.successCount++;
      if (this.successCount >= this.options.successThreshold) {
        this.reset();
      }
    } else {
      this.reset();
    }
  }

  private onFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    if (this.failureCount >= this.options.failureThreshold) {
      this.state = 'open';
    }
  }

  private reset() {
    this.state = 'closed';
    this.failureCount = 0;
    this.successCount = 0;
  }
}
```

### Where to Place Circuit Breakers

- External API calls (third-party services)
- Database connections
- Microservice-to-microservice calls
- AI model inference endpoints

## Bulkhead Pattern

Named after ship compartments — if one section floods, the others stay dry. In software, isolate resources so failure in one part doesn't consume all available resources.

### Thread Pool Bulkhead

```typescript
class Bulkhead {
  private active = 0;
  private queue: (() => void)[] = [];

  constructor(private maxConcurrent: number, private maxQueue: number) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.active >= this.maxConcurrent) {
      if (this.queue.length >= this.maxQueue) {
        throw new Error('Bulkhead queue full');
      }
      await new Promise<void>((resolve) => this.queue.push(resolve));
    }

    this.active++;
    try {
      return await fn();
    } finally {
      this.active--;
      this.queue.shift()?.();
    }
  }
}

// Isolate different services into separate bulkheads
const dbBulkhead = new Bulkhead(5, 10);
const apiBulkhead = new Bulkhead(3, 5);
const aiBulkhead = new Bulkhead(2, 2);
```

### Resource Pools

Use the same principle for connection pools, memory pools, and thread pools. Prisma, for example, has a `connectionLimit` option — set it per service.

## Graceful Degradation

When a dependency fails, don't show an error page — show what you _can_ show.

### Strategies

| Strategy | Example | User Experience |
|----------|---------|-----------------|
| **Fallback data** | Show cached/stale data | Non-critical section still renders |
| **Feature flags** | Hide the broken widget | Page works, feature disappears |
| **Partial content** | Load comments, skip recommendations | Main content visible |
| **Skeleton state** | Gray placeholder boxes | Perceived performance |

### Implementation Pattern

```typescript
function ProfilePage() {
  const profile = useQuery('profile', fetchProfile);
  const recommendations = useQuery('recommendations', fetchRecs, {
    retry: 0, // Don't block the page on non-critical data
  });

  if (profile.isLoading) return <Skeleton />;
  if (profile.isError) return <ErrorPage />;

  return (
    <div>
      <ProfileCard user={profile.data} />
      {recommendations.isSuccess && (
        <Recommendations items={recommendations.data} />
      )}
    </div>
  );
}
```

## React Error Boundaries

A class component that catches JavaScript errors in its child component tree.

```typescript
import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, info: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
    this.props.onError?.(error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-6 text-center">
            <h2>Something went wrong</h2>
            <button onClick={() => this.setState({ hasError: false, error: null })}>
              Try again
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

// Usage — wrap each independent section
<ErrorBoundary fallback={<ProfileErrorFallback />}>
  <ProfileSection />
</ErrorBoundary>
<ErrorBoundary fallback={<FeedErrorFallback />}>
  <FeedSection />
</ErrorBoundary>
```

## Centralized Error Tracking

Logging to the console is not enough. Set up centralized error tracking that captures:

1. **Error message and stack trace**
2. **User context** (user ID, session ID)
3. **Environment** (browser, OS, app version)
4. **Request context** (URL, params, headers)
5. **Timeline of preceding events**

### Client-Side Integration

```typescript
// error-tracker.ts
interface ErrorEvent {
  message: string;
  stack?: string;
  timestamp: number;
  url: string;
  userId?: string;
  metadata?: Record<string, unknown>;
}

class ErrorTracker {
  private events: ErrorEvent[] = [];

  capture(error: Error, metadata?: Record<string, unknown>) {
    const event: ErrorEvent = {
      message: error.message,
      stack: error.stack,
      timestamp: Date.now(),
      url: window.location.href,
      userId: localStorage.getItem('userId') || undefined,
      metadata,
    };
    this.events.push(event);

    // In production, send to your error tracking service
    // this.sendToBackend(event);

    // In development, log to console
    if (process.env.NODE_ENV === 'development') {
      console.error('[ErrorTracker]', event);
    }
  }

  getEvents(): ErrorEvent[] {
    return this.events;
  }
}

export const errorTracker = new ErrorTracker();

// Global error handler
window.onerror = (message, source, lineno, colno, error) => {
  errorTracker.capture(error || new Error(String(message)));
};

window.onunhandledrejection = (event) => {
  errorTracker.capture(event.reason instanceof Error
    ? event.reason
    : new Error(String(event.reason))
  );
};
```

## Combining Patterns

Real systems nest these patterns:

```
Client → [Retry] → [Circuit Breaker] → [Bulkhead] → [API Service]
                                                         │
                                                         └→ [Cached Fallback]
```

```typescript
async function resilientApiCall<T>(
  serviceName: string,
  fn: () => Promise<T>
): Promise<T> {
  const bulkhead = getBulkhead(serviceName);
  const circuitBreaker = getCircuitBreaker(serviceName);

  return bulkhead.run(async () => {
    return circuitBreaker.call(async () => {
      return fetchWithRetry(fn, { maxRetries: 2 });
    });
  });
}
```

## AI Agent Resilience

When your app depends on AI model calls, resilience is critical:

```typescript
async function callLLMWithFallback(prompt: string): Promise<string> {
  // Primary: fast model
  try {
    return await callAnthropic(prompt);
  } catch {
    // Fallback: different provider
    return await callOpenAI(prompt);
  }
}

async function callAnthropic(prompt: string): Promise<string> {
  // Circuit breaker protects against rate limits
  return circuitBreaker.call(async () => {
    return fetchWithRetry(() => anthropic.messages.create({ prompt }), {
      maxRetries: 3,
      baseDelay: 2000,
    });
  });
}
```

## Verification

Run these checks to verify your resilience layer:

```bash
# Test retry behavior
curl -X POST http://localhost:3000/api/test-retry

# Test circuit breaker (trigger 5 failures)
for i in $(seq 1 6); do curl http://localhost:3000/api/failing-endpoint; done

# Check error tracking events
curl http://localhost:3000/api/error-tracker/events

# Verify error boundaries render fallbacks
npx playwright test tests/error-boundaries.spec.ts
```
