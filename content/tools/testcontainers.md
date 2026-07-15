---
title: Testcontainers
category: Testing
difficulty: Intermediate
---

## What It Is

Testcontainers is a library that provides **disposable, lightweight Docker containers** for integration testing. Instead of mocking your database, message queue, or cache, Testcontainers lets you spin up a real PostgreSQL, Redis, Kafka, or any other service inside a Docker container at the start of a test and tear it down automatically when the test finishes. This gives you a production-like environment without the overhead of managing dedicated infrastructure.

Testcontainers has first-class support for Java, .NET, Go, Python, Node.js, and Rust, and integrates with every major test runner (JUnit, pytest, Vitest, MSTest, etc.).

## Why It's Used in This Textbook

Testcontainers is introduced in **Chapter 5** (Database Testing) and expanded in **Chapter 7** (Integration Testing). The textbook uses it to demonstrate:

- **Database integration tests** that run against a real PostgreSQL instance inside a container, replacing in-memory SQLite test databases that behave differently from production (Ch 5).
- **Multi-service integration tests** where a test simultaneously starts PostgreSQL, Redis, and a Kafka container to validate the entire data pipeline (Ch 7).
- **Parallel test execution** with container reuse to keep CI pipelines fast.
- **Network isolation** patterns that prevent tests from accidentally reaching external services.

The textbook favours Testcontainers over alternatives like H2 (embedded database) or `docker-compose` because Testcontainers is code-driven, container lifecycle is scoped to individual tests or suites, and containers are automatically cleaned up even if tests crash.

## Key Concepts Explained Simply

### Container Lifecycle

Each Testcontainers instance has a well-defined lifecycle:

1. **Container creation** — You define the image, ports, environment variables, and startup commands.
2. **Container start** — Docker pulls the image (if not cached) and runs it. Testcontainers waits for a configured port or a custom log message to confirm the service is ready.
3. **Test execution** — Your test code connects to the container via host and port (provided by Testcontainers at runtime).
4. **Container stop** — After the test (or test class) finishes, the container is stopped and removed. Resources are freed even if the test throws an unhandled exception.

### Module System

Testcontainers provides pre-built **modules** for popular services. Instead of writing manual Docker commands for PostgreSQL or Redis, you use dedicated classes that handle health checks, default ports, and connection strings automatically:

- `PostgreSQLContainer` — Returns a JDBC URL or connection string dynamically.
- `RedisContainer` — Supports Redis Stack for advanced data structures.
- `KafkaContainer` — Configures topics and partitions automatically.
- `LocalStackContainer` — Emulates AWS S3, DynamoDB, SQS, and more.

You can also use the generic `GenericContainer` for any Docker image.

### Parallel Tests

Testcontainers supports **parallel test execution** by assigning unique ports to each container. With JUnit 5 or Vitest, tests in different threads can each spin up their own PostgreSQL container without port conflicts. The `Ryuk` resource reaper (a sidecar container) ensures containers from crashed or interrupted tests are garbage-collected.

### Database Testing

The most common use case is replacing an in-memory test database with a containerised real database. An in-memory SQLite database might accept `INSERT` statements that PostgreSQL rejects due to type constraints, check constraints, or trigger logic. A containerised PostgreSQL instance surfaces these differences during testing, not in production.

### Network Isolation

Testcontainers can create **custom Docker networks** for a test. Containers connected to the same custom network can reference each other by container name, mimicking a production microservice topology. This prevents tests from accidentally reaching external databases, staging servers, or other developers' containers.

## Basic Usage Example

### Installation (Node.js / Vitest)

```bash
npm install -D @testcontainers/postgresql @testcontainers/redis
```

### Database Test with PostgreSQL

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';

let pool: Pool;

beforeAll(async () => {
  const container = await new PostgreSqlContainer()
    .withDatabase('testdb')
    .withUsername('test')
    .withPassword('test')
    .start();

  pool = new Pool({ connectionString: container.getConnectionUri() });
}, 30000);

afterAll(async () => {
  await pool.end();
});

it('should insert and retrieve a user', async () => {
  const result = await pool.query(
    'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id',
    ['Alice', 'alice@example.com']
  );
  expect(result.rows[0].id).toBeGreaterThan(0);

  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [
    result.rows[0].id,
  ]);
  expect(rows[0].name).toBe('Alice');
});
```

### Multi-Service Integration Test

```typescript
import { describe, it, expect } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer } from '@testcontainers/redis';
import { KafkaContainer } from '@testcontainers/kafka';
import { Pool } from 'pg';
import { createClient } from 'redis';
import { Kafka } from 'kafkajs';

describe('order processing pipeline', () => {
  it('persists order in PostgreSQL, caches in Redis, and publishes to Kafka', async () => {
    const postgres = await new PostgreSqlContainer().start();
    const redis = await new RedisContainer().start();
    const kafka = await new KafkaContainer().start();

    const pgPool = new Pool({ connectionString: postgres.getConnectionUri() });
    const redisClient = createClient({ url: redis.getConnectionUri() });
    await redisClient.connect();

    const kafkaClient = new Kafka({
      clientId: 'test',
      brokers: [kafka.getBootstrapServers()],
    });
    const producer = kafkaClient.producer();
    await producer.connect();

    // Simulate order creation
    const orderId = 'ORD-001';
    await pgPool.query(
      'INSERT INTO orders (id, status) VALUES ($1, $2)',
      [orderId, 'created']
    );
    await redisClient.set(`order:${orderId}`, JSON.stringify({ status: 'created' }));
    await producer.send({
      topic: 'order-events',
      messages: [{ key: orderId, value: 'OrderCreated' }],
    });

    const cached = await redisClient.get(`order:${orderId}`);
    expect(JSON.parse(cached!).status).toBe('created');

    await postgres.stop();
    await redis.stop();
    await kafka.stop();
  }, 60000);
});
```

### Generic Container for Custom Services

```typescript
import { GenericContainer } from 'testcontainers';

const container = await new GenericContainer('my-api:latest')
  .withExposedPorts(3000)
  .withEnvironment({ NODE_ENV: 'test' })
  .withWaitStrategy(Wait.forLogMessage('Server started'))
  .start();

const url = `http://localhost:${container.getMappedPort(3000)}`;
// Run HTTP tests against this URL
await container.stop();
```

### Network Isolation Example

```typescript
import { Network, PostgreSqlContainer, GenericContainer } from 'testcontainers';

const network = await new Network().start();

const db = await new PostgreSqlContainer()
  .withNetwork(network)
  .withNetworkAliases('database')
  .start();

const app = await new GenericContainer('my-app:latest')
  .withNetwork(network)
  .withEnvironment({ DATABASE_URL: 'postgres://test:test@database:5432/testdb' })
  .withExposedPorts(3000)
  .start();

// app connects to db using the hostname "database", resolved inside the Docker network
await app.stop();
await db.stop();
await network.stop();
```

### CI Integration

```bash
# Docker must be available in CI
docker info
```

Most CI runners (GitHub Actions, GitLab CI, CircleCI) come with Docker pre-installed. Testcontainers works out of the box. For environments without a Docker daemon, Testcontainers supports **Testcontainers Cloud** which provides a remote Docker socket.

## Related Tools Mentioned in the Textbook

- **Playwright** — Testcontainers provides the real backend services for E2E tests that Playwright executes against the full stack (Ch 7).
- **Pact** — While Testcontainers verifies the internal integration between services, Pact (Ch 7) verifies the external contracts between independently deployed microservices.
- **Prometheus** — Testcontainers can start a Prometheus container (Ch 9) in integration tests to validate that custom metrics are scraped correctly, closing the loop between integration testing and observability.
- **k6 / Locust** — Testcontainers starts the system-under-test; k6 (Ch 11) drives load against it. The textbook pairs both in a single CI pipeline to verify performance before deployment.
