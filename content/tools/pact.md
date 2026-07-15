---
title: Pact
category: Testing
difficulty: Advanced
---

## What It Is

Pact is a **consumer-driven contract testing** (CDCT) tool for microservices. Instead of traditional integration tests that deploy multiple services together and run broad end-to-end scenarios, Pact allows each service to independently verify that the HTTP or message interactions it relies on are compatible with the provider's actual API.

The core idea: the **consumer** (a service that makes HTTP requests) writes a test that records its expectations — the request shape, headers, and the expected response. This expectation is saved as a **pact file** (JSON). The **provider** (the service that handles the request) replays this pact file during its own test suite to verify it can satisfy every interaction the consumer expects. If the consumer expects a `200` with a `total` field and the provider changes the response to `204` or renames the field, the provider's tests break before the change is deployed.

Pact is maintained by the Pact Foundation and has SDKs for JavaScript, Java, Go, Python, .NET, Ruby, and more.

## Why It's Used in This Textbook

Pact is the central tool in **Chapter 7** (Integration Testing). The textbook uses Pact to teach:

- **Contract testing as an alternative to brittle E2E integration tests** across a microservice architecture.
- **The consumer-driven workflow**: consumers define what they need, providers confirm they deliver it.
- **The Pact Broker**, which acts as a central registry for pacts, enabling cross-team visibility and automated deployment gating.
- **Can-I-Deploy**, the tool that checks whether a given version of a service is safe to deploy given the current contracts.

The textbook contrasts Pact with Playwright (UI-layer E2E) and Testcontainers (internal integration); Pact sits in the middle, verifying service-to-service contracts without deploying the entire system.

## Key Concepts Explained Simply

### Consumer-Driven Contracts

In a traditional integration test, you deploy Service A and Service B together and run a test. This is slow (deployment overhead), fragile (network flakiness), and tightly couples the release cycles of both teams.

A consumer-driven contract flips this: Service A (the consumer) writes a test that records exactly how it calls Service B (the provider). This recorded interaction forms a **contract**. Service B then replays that contract in its own test environment — no deployment of Service A needed — to verify it still supports the interaction.

The contract covers:
- **Request**: HTTP method, path, query parameters, headers, and body (using flexible matchers, not exact values).
- **Response**: status code, headers, and body structure.

### Pact Broker

The Pact Broker is a web application that stores published pact files, verification results, and version metadata. Teams publish pacts from consumer CI builds and verification results from provider CI builds. The Broker answers questions like:

- "Does the latest version of Service B support all interactions that Service A needs?"
- "Which version of Service A can I safely deploy alongside the current version of Service B?"

The Broker supports webhooks for cross-team notifications and integrates with matrix-based dependency visualisation.

### Provider Verification

During the provider's CI pipeline, Pact replays every pact file published by every consumer. For each interaction, the provider:

1. Receives the request from the pact file.
2. Routes it through the actual request handler (controller, router, etc.).
3. Compares the actual response against the expected response from the pact.
4. Reports a pass or fail for each interaction.

Provider verification can be run against the provider's test environment, a containerised instance (via Testcontainers), or a deployed staging environment.

### Can-I-Deploy

`can-i-deploy` is a Pact CLI tool that queries the Pact Broker to determine whether a given application version can be deployed to a specific environment. It checks:

- All consumers have verified their pacts against this provider version.
- The provider has verified all pacts from dependent consumers.
- No pending pacts require verification.

If the check fails, the deployment pipeline aborts. This gates releases on contract compatibility.

### Webhooks

Webhooks in the Pact Broker trigger external actions when pacts change or verification completes. Typical uses:

- Notifying a consumer team's CI when a provider breaks a contract.
- Triggering a provider CI build when a consumer publishes a new pact.
- Updating a Slack channel or Jira ticket with contract status.

## Basic Usage Example

### Installation (Node.js)

```bash
npm install -D @pact-foundation/pact @pact-foundation/pact-core
```

### Consumer-Side Test (Service A)

```typescript
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { ApiClient } from './api-client';

const provider = new PactV3({
  consumer: 'OrderWebApp',
  provider: 'OrderApi',
});

describe('OrderWebApp → OrderApi', () => {
  it('returns order details for a valid order ID', async () => {
    provider
      .given('an order with ID 100 exists')
      .uponReceiving('a request for order 100')
      .withRequest({
        method: 'GET',
        path: '/api/orders/100',
        headers: { Accept: 'application/json' },
      })
      .willRespondWith({
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: {
          id: MatchersV3.integer(100),
          status: MatchersV3.term({ generate: 'shipped', matcher: '^(pending|shipped|delivered)$' }),
          items: MatchersV3.eachLike({ sku: MatchersV3.string('ABC'), quantity: MatchersV3.integer(2) }),
        },
      });

    await provider.executeTest(async (mockServer) => {
      const client = new ApiClient(mockServer.url);
      const order = await client.getOrder(100);

      expect(order.id).toBe(100);
      expect(['pending', 'shipped', 'delivered']).toContain(order.status);
    });
  });
});
```

### Publishing the Pact File

```bash
npx pact-broker publish ./pacts \
  --consumer-app-version 1.0.0 \
  --broker-base-url https://pact-broker.example.com
```

### Provider-Side Verification (Service B)

```typescript
import { Verifier } from '@pact-foundation/pact';

describe('OrderApi provider verification', () => {
  it('validates all consumer pacts', async () => {
    const verifier = new Verifier({
      provider: 'OrderApi',
      providerBaseUrl: 'http://localhost:4000',
      pactBrokerUrl: 'https://pact-broker.example.com',
      consumerVersionSelectors: [
        { matchingBranch: true, latest: true },
      ],
      stateHandlers: {
        'an order with ID 100 exists': async () => {
          // Set up the database or mock to ensure order 100 exists
          await seedDatabase({ id: 100, status: 'shipped' });
        },
      },
    });

    await verifier.verifyProvider();
  });
});
```

### Can-I-Deploy Check

```bash
pact-broker can-i-deploy \
  --pacticipant OrderApi \
  --version 1.2.3 \
  --to-environment production \
  --broker-base-url https://pact-broker.example.com
```

Output:

```
Computer says yes \o/

CONSUMER       | CURRENT VERSION | VERIFIED | SUPPORTED
OrderWebApp    | 1.0.0           | true     | true

All required verifications have been run and are ✅
```

### CI Integration (Provider Pipeline)

```yaml
jobs:
  verify-pacts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run test:pact:verify
        env:
          PACT_BROKER_BASE_URL: ${{ secrets.PACT_BROKER_URL }}
          PACT_BROKER_TOKEN: ${{ secrets.PACT_BROKER_TOKEN }}
      - if: success()
        run: |
          pact-broker record-deployment \
            --pacticipant OrderApi \
            --version 1.2.3 \
            --environment staging
```

## Related Tools Mentioned in the Textbook

- **Playwright** — Pact verifies service-to-service contracts; Playwright (Ch 6, 7) verifies the frontend against the actual APIs. Both are needed for a complete confidence picture.
- **Testcontainers** — Provider verification often runs against a containerised version of the provider (Ch 7), started by Testcontainers, to avoid deploying to a shared environment.
- **k6 / Locust** — After contract verification passes, k6 (Ch 11) validates that the provider meets performance requirements under load.
- **Prometheus** — Pact Broker metrics (verification times, contract counts) can be exposed to Prometheus (Ch 9) for monitoring the health of the contract testing ecosystem across teams.
