---
title: Background Jobs & Real-Time Features
subtitle: WebSockets, Socket.io, BullMQ, and Redis
description: Go beyond request-response. Add real-time features (chat, live notifications) with WebSockets and Socket.io. Offload slow tasks (email sending, image processing) to background job queues using BullMQ and Redis.
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - Chapters 10-13 completed
  - Express.js proficiency
learningObjectives:
  - Understand synchronous vs. asynchronous task execution
  - Add real-time bidirectional communication with Socket.io
  - Set up a job queue with BullMQ and Redis
  - Offload email sending and other slow tasks to background workers
  - Monitor and retry failed jobs
keyConcepts:
  - Synchronous vs. Asynchronous
  - WebSockets & Socket.io
  - Message Queues (BullMQ)
  - Redis as a Job Store
  - Background Workers
  - Job Retry & Failure Handling
---

# Chapter 14: Background Jobs & Real-Time Features

## 14.1 The Restaurant Kitchen Analogy

In a restaurant kitchen, there are two types of work:

**Synchronous** — The chef takes an order, cooks it immediately, and hands it to the waiter. The waiter waits at the pass until the dish is ready. This is like a normal HTTP request.

**Asynchronous** — The chef starts a slow-cook dish that takes 3 hours, puts a note on the board, and moves on to other orders. When the dish is done, the sous-chef plates it and calls the waiter. This is like a background job.

**Real-time** — The chef has a TV screen showing which tables are waiting, which orders are almost ready, and when ingredients run low. Updates appear instantly on everyone's screens. This is like WebSockets.

## 14.2 Synchronous vs. Asynchronous

Every time a user sends a request, the server processes it and sends a response. This works fine for fast operations (fetching a user, creating a record).

But some operations are too slow to do synchronously:

- Sending an email (500ms - 2s)
- Resizing an image (100ms - 5s)
- Generating a PDF (1s - 10s)
- Processing a video (minutes to hours)

If your API waits for email before responding, the user sees a loading spinner for seconds. Instead, we return immediately with "Email queued" and process it in the background.

## 14.3 WebSockets and Socket.io

HTTP is request-response: the client asks, the server answers. What if the server needs to send data without being asked? (A new chat message, a notification, a live score update.)

**WebSockets** create a persistent, bidirectional connection between client and server. Once connected, either side can send data at any time.

**Socket.io** is the most popular WebSocket library for Node.js. It adds:
- Auto-reconnection if the connection drops
- Rooms (group users by chat room)
- Fallback to long-polling if WebSockets aren't supported

**Server setup:**

```javascript
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173' },
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('chat-message', (data) => {
    // Broadcast to everyone in the room (including sender)
    io.to(data.roomId).emit('chat-message', {
      user: data.user,
      message: data.message,
      timestamp: new Date(),
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(3001, () => console.log('Server with WebSockets running on 3001'));
```

**Client (React) setup:**

```bash
npm install socket.io-client
```

```jsx
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001');

function ChatRoom({ roomId, username }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    socket.emit('join-room', roomId);

    socket.on('chat-message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socket.off('chat-message');
    };
  }, [roomId]);

  const sendMessage = () => {
    if (!input.trim()) return;
    socket.emit('chat-message', {
      roomId,
      user: username,
      message: input,
    });
    setInput('');
  };

  return (
    <div>
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i}><strong>{msg.user}:</strong> {msg.message}</div>
        ))}
      </div>
      <input value={input} onChange={(e) => setInput(e.target.value)} />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
```

## 14.4 BullMQ and Redis — Background Job Queues

BullMQ is a job queue library for Node.js. It uses Redis to store and manage jobs.

**Why use a queue?**

Imagine 100 users sign up at the same time. Each registration triggers a welcome email. If you send each email synchronously, the last user waits 100 × 2s = 200 seconds for a response.

With a queue:
1. The API creates 100 jobs (takes microseconds)
2. The API responds immediately to all 100 users
3. Worker processes handle them one at a time (or in parallel)
4. Failed jobs are retried automatically

**Setup:**

```bash
npm install bullmq ioredis
```

**Creating a queue and adding jobs:**

```javascript
// queue/emailQueue.js
const { Queue } = require('bullmq');
const redis = require('ioredis');

const connection = new redis({ host: 'localhost', port: 6379 });
const emailQueue = new Queue('email', { connection });

async function sendWelcomeEmail(userEmail, userName) {
  await emailQueue.add('welcome-email', {
    email: userEmail,
    name: userName,
    type: 'welcome',
  }, {
    attempts: 3,        // Retry 3 times on failure
    backoff: { type: 'exponential', delay: 5000 }, // Wait longer between retries
  });
}
```

**Processing jobs (in a separate process or file):**

```javascript
// workers/emailWorker.js
const { Worker } = require('bullmq');

const worker = new Worker('email', async (job) => {
  const { email, name, type } = job.data;

  console.log(`Sending ${type} email to ${email}`);

  // Simulate sending email
  await sendEmail(email, `Welcome, ${name}!`);

  console.log(`Email sent to ${email}`);
}, { connection });

worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err.message);
});
```

**Running the worker:**

```bash
node workers/emailWorker.js
```

## 14.5 Real-World Use Cases

**Email sending (Nodemailer + BullMQ):**

```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const worker = new Worker('email', async (job) => {
  const { to, subject, html } = job.data;
  await transporter.sendMail({ from: 'noreply@myapp.com', to, subject, html });
}, { connection });
```

**Image processing (Sharp + BullMQ):**

```javascript
const sharp = require('sharp');

const worker = new Worker('image-processing', async (job) => {
  const { inputPath, outputPath, sizes } = job.data;

  for (const size of sizes) {
    await sharp(inputPath)
      .resize(size.width, size.height)
      .toFile(`${outputPath}/${size.name}.jpg`);
  }
}, { connection });
```

**Push notifications via WebSockets when a job completes:**

```javascript
worker.on('completed', (job) => {
  // Send real-time notification to the user
  io.to(`user-${job.data.userId}`).emit('job-completed', {
    jobId: job.id,
    result: job.returnvalue,
  });
});
```

## 14.6 Redis — The Glue

Redis is an in-memory data store. It's used by BullMQ to store jobs, but it's also useful for:

- **Caching** — Store API responses to serve them faster next time
- **Sessions** — Store session data for load-balanced servers
- **Rate limiting** — Track request counts per user/IP
- **Pub/Sub** — Send messages between different services

```javascript
const Redis = require('ioredis');
const redis = new Redis();

// Set a value with expiration (10 minutes)
await redis.set('user:42', JSON.stringify(userData), 'EX', 600);

// Get a value
const cached = await redis.get('user:42');

// Rate limiting
const attempts = await redis.incr(`login:${ip}`);
if (attempts > 5) {
  throw new Error('Too many attempts');
}
```

---

## Key Takeaways

- Synchronous operations block the response; asynchronous operations (queues) return immediately and process in the background.
- WebSockets enable real-time, bidirectional communication between client and server.
- Socket.io handles reconnection, rooms, and fallback automatically.
- BullMQ + Redis provides reliable job queues with retries, delays, and monitoring.
- Background workers run in separate processes and can be scaled independently.

## Common Pitfalls

- ❌ Blocking the event loop with CPU-heavy tasks — use worker threads or queues for that.
- ❌ Not handling WebSocket disconnections — users lose the connection and don't get updates.
- ❌ Forgetting `socket.off()` in React's `useEffect` cleanup — listeners stack up and cause memory leaks.
- ❌ Running workers on the same process as the API — they compete for CPU.
- ❌ Not configuring Redis persistence — if Redis restarts, unprocessed jobs are lost.
