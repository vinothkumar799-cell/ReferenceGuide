---
title: Redis
category: Infrastructure
difficulty: Intermediate
---

## What it is

Redis (Remote Dictionary Server) is an open-source, in-memory data structure store that operates with blazing speed. Unlike traditional databases that persist primarily to disk, Redis keeps the entire dataset in RAM, which means reads and writes complete in sub-millisecond latency. It supports a rich set of data types — strings, hashes, lists, sets, sorted sets, bitmaps, streams, and more — along with built-in features like key expiration, pub/sub messaging, Lua scripting, and automatic failover via Sentinel or Redis Cluster.

Redis is not a replacement for PostgreSQL; it is a **complementary** system. Postgres is the durable source of truth; Redis sits in front (or alongside) it to handle high-throughput, low-latency workloads.

## Why it's used in the textbook

Redis appears in **Chapter 5** (Backend Patterns), **Chapter 10** (Caching & Performance), and **Chapter 11** (Scaling). The textbook uses it to teach:

- **Caching strategies** — reducing database load by storing frequently queried data in Redis.
- **Pub/Sub messaging** — real-time notifications and event broadcasting between services.
- **Rate limiting** — protecting APIs from abuse with sliding window counters.
- **Session storage** — persisting user sessions outside of the Node.js process for horizontal scaling.
- **Data structures** — using sorted sets for leaderboards, lists for job queues, and hashes for object caching.

## Key concepts explained simply

### Caching Strategies

Caching means storing the result of an expensive operation (e.g., a database query or API call) so that subsequent identical requests are served instantly from memory. Redis is the most common cache backend.

The two most common strategies are:

- **Cache-Aside (Lazy Loading):** The application checks Redis first. On a hit, return the cached value. On a miss, fetch from PostgreSQL, store in Redis with a TTL (time-to-live), then return. Subsequent requests hit the cache until the TTL expires.

- **Write-Through:** The application writes to PostgreSQL *and* Redis simultaneously (or updates Redis on write). This keeps the cache warm but adds write latency.

```typescript
// Cache-Aside pattern (pseudocode)
async function getUser(id: string) {
  const cached = await redis.get(`user:${id}`);
  if (cached) return JSON.parse(cached);

  const user = await db.user.findUnique({ where: { id } });
  await redis.setex(`user:${id}`, 3600, JSON.stringify(user));
  return user;
}
```

Redis supports **automatic key eviction** — when memory is full, it evicts least-recently-used (LRU) keys by default.

### Pub/Sub Messaging

Pub/Sub (Publish/Subscribe) is a messaging pattern where **publishers** send messages to channels without knowing who (if anyone) is listening, and **subscribers** listen to channels without knowing who published the message. Redis has a built-in, lightweight Pub/Sub mechanism.

```typescript
// Publisher
await redis.publish('notifications', JSON.stringify({ userId: 1, text: 'New message' }));

// Subscriber (in a separate process)
await redis.subscribe('notifications', (message) => {
  console.log('Received:', message);
});
```

The textbook uses this pattern in Chapter 10 for real-time notification feeds and in Chapter 11 for inter-service communication in a microservices architecture.

### Rate Limiting

Rate limiting controls how many requests a client can make in a given time window. A common algorithm using Redis is the **sliding window counter**, where each request increments a counter keyed by the client's IP (or user ID) with a TTL equal to the window duration.

```typescript
const WINDOW_SEC = 60;
const MAX_REQUESTS = 100;

async function rateLimit(ip: string): Promise<boolean> {
  const key = `rate:${ip}`;
  const current = await redis.incr(key);
  if (current === 1) await redis.expire(key, WINDOW_SEC);
  return current <= MAX_REQUESTS;
}
```

If `rateLimit` returns `false`, the server responds with `429 Too Many Requests`.

### Session Store

By default, many frameworks store sessions in memory — but that doesn't survive server restarts or scale across multiple instances. Redis provides a **shared, persistent session store** accessible from every server instance. Each session is a hash or a string keyed by the session ID, with an expiration matching the session lifetime.

```typescript
// Express + connect-redis example (conceptual)
import session from 'express-session';
import RedisStore from 'connect-redis';

app.use(session({
  store: new RedisStore({ client: redis }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
```

In the textbook's Next.js examples (Chapter 6), NextAuth.js can use Redis as a session store for the database strategy.

### Data Structures

Redis is more than a key-value store. Its data types enable expressive operations:

- **String** — simple keys like `user:1:email → "alice@example.com"`
- **Hash** — maps: `user:1 → { name: "Alice", email: "..." }`
- **List** — ordered queue: `LPUSH queue:jobs job1`, `BRPOP queue:jobs 0`
- **Set** — unique members: `SADD tags:post:42 "redis"`, `SMEMBERS tags:post:42`
- **Sorted Set** — ordered by score: `ZADD leaderboard 1000 "alice"`, `ZRANGE leaderboard 0 9 WITHSCORES`
- **Stream** — append-only log: `XADD mystream * field value`

## Basic usage example with code

### 1. Install and start Redis (local dev)

```bash
# Using Docker
docker run --name redis -p 6379:6379 -d redis:7-alpine
```

### 2. Install the Redis client for Node.js

```bash
npm install ioredis
```

### 3. Connect and cache database results

```typescript
import Redis from 'ioredis';

const redis = new Redis(); // defaults to localhost:6379

async function getCachedPosts() {
  const CACHE_KEY = 'posts:recent';
  const TTL_SEC = 300; // 5 minutes

  // Try cache
  const cached = await redis.get(CACHE_KEY);
  if (cached) {
    console.log('Cache hit');
    return JSON.parse(cached);
  }

  // Miss — fetch from database
  console.log('Cache miss');
  const posts = await db.post.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  // Store in cache
  await redis.setex(CACHE_KEY, TTL_SEC, JSON.stringify(posts));
  return posts;
}
```

### 4. Implement rate limiting with a sliding window

```typescript
const WINDOW = 60;          // 60 seconds
const LIMIT = 10;           // max 10 requests per window

async function checkRateLimit(userId: string): Promise<boolean> {
  const key = `ratelimit:${userId}`;
  const now = Date.now();
  const windowStart = now - WINDOW * 1000;

  // Remove entries outside the window
  await redis.zremrangebyscore(key, 0, windowStart);
  // Count entries in the window
  const count = await redis.zcard(key);

  if (count >= LIMIT) return false;

  // Add current request
  await redis.zadd(key, now, `${now}:${Math.random()}`);
  await redis.expire(key, WINDOW);
  return true;
}
```

### 5. Use Pub/Sub for real-time notifications

```typescript
// subscriber.ts
import Redis from 'ioredis';

const sub = new Redis();

sub.subscribe('channel:updates', (err, count) => {
  if (err) console.error(err);
  console.log(`Subscribed to ${count} channel(s)`);
});

sub.on('message', (channel, message) => {
  console.log(`[${channel}] ${message}`);
});
```

```typescript
// publisher.ts
import Redis from 'ioredis';

const pub = new Redis();

setInterval(() => {
  pub.publish('channel:updates', `Tick ${Date.now()}`);
}, 2000);
```

### 6. Use a sorted set for a leaderboard

```typescript
// Add scores
await redis.zadd('leaderboard', 1500, 'alice', 2200, 'bob', 800, 'charlie');

// Get top 10
const top10 = await redis.zrevrange('leaderboard', 0, 9, 'WITHSCORES');
console.log(top10); // ['bob', '2200', 'alice', '1500', 'charlie', '800']

// Get Alice's rank
const rank = await redis.zrevrank('leaderboard', 'alice');
console.log(rank); // 1 (0-indexed, so second place)
```

## Related tools mentioned in the textbook

- **PostgreSQL** — Redis is always discussed alongside Postgres in the textbook. Postgres is the durable store; Redis is the fast cache/pub-sub/session layer. Covered in Chapter 5 and throughout.
- **ioredis** — The Node.js Redis client used in all textbook examples (Chapter 5, 10, 11). Supports cluster, sentinel, pipelines, and Lua scripting.
- **BullMQ** — A job queue library built on top of Redis (Chapter 11). Uses Redis lists and sorted sets to manage background task processing with retries, delays, and concurrency control.
- **NextAuth.js** — Can be configured to use Redis as a session store via a custom adapter, mentioned in Chapter 5 and 6.
- **Docker** — The textbook's dev environment (Chapter 2) runs Redis in a container via Docker Compose alongside Postgres and the application server.
