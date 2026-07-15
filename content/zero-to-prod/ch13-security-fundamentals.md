---
title: Security Fundamentals
subtitle: SQL Injection, XSS, CORS, Rate Limiting, and Helmet.js
description: Protect your app from the most common attacks. Prevent SQL injection with parameterized queries, block XSS with input sanitization, configure CORS properly, and add rate limiting to prevent abuse.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 10-12 completed
  - Backend API running
learningObjectives:
  - Prevent SQL injection using parameterized queries
  - Sanitize user input to block XSS attacks
  - Configure CORS to allow only trusted origins
  - Implement rate limiting to prevent abuse
  - Apply security best practices with Helmet.js
keyConcepts:
  - SQL Injection Prevention
  - XSS (Cross-Site Scripting)
  - CORS Configuration
  - Rate Limiting Strategies
  - Helmet.js Security Headers
  - Input Validation & Sanitization
---

# Chapter 13: Security Fundamentals

## 13.1 The Building Security Analogy

A web application is like a building. You wouldn't leave the doors unlocked, let strangers wander into any room, or ignore the fire alarm. Yet beginners make these exact mistakes with their web apps.

- **SQL Injection** = Someone slips through a restricted door by pretending to be an employee
- **XSS** = Someone posts a "free coffee" sign that actually steals wallets
- **CORS** = The building's guest policy — who's allowed in, who's turned away
- **Rate Limiting** = The bouncer who says "one person per second" to prevent a stampede

## 13.2 SQL Injection

SQL injection is one of the oldest and most dangerous web vulnerabilities. It happens when user input is directly concatenated into SQL queries.

**Vulnerable code:**

```javascript
// NEVER do this
const email = req.body.email;
const query = `SELECT * FROM users WHERE email = '${email}'`;
db.execute(query);
```

If a user enters `admin@example.com' OR '1'='1`, the query becomes:

```sql
SELECT * FROM users WHERE email = 'admin@example.com' OR '1'='1'
```

This returns ALL users — the `OR '1'='1'` is always true. An attacker can log in as any user.

Even worse — they can delete data:

```
email: '; DROP TABLE users; --
```

The query becomes:

```sql
SELECT * FROM users WHERE email = ''; DROP TABLE users; --'
```

Your users table is gone.

**The fix — Parameterized Queries:**

```javascript
// Use parameterized queries (or an ORM)
const email = req.body.email;
const query = 'SELECT * FROM users WHERE email = $1';
db.execute(query, [email]); // The $1 placeholder is escaped by the database
```

With parameterized queries, the database treats the input as data, not as executable SQL. Even if someone types `' OR '1'='1`, it's just a string literal looking for an email with that exact text.

**The ORM alternative:** Prisma and Mongoose handle this automatically — another reason to use an ORM (Chapter 19).

## 13.3 XSS — Cross-Site Scripting

XSS occurs when an attacker injects malicious JavaScript into your web pages. If your app displays user-generated content (comments, posts, usernames) without sanitizing it, an attacker can:

- Steal cookies and session tokens
- Redirect users to malicious sites
- Deface your pages
- Log keystrokes

**Vulnerable code:**

```jsx
function Comment({ text }) {
  return <div dangerouslySetInnerHTML={{ __html: text }} />;
}
```

If a user posts `<script>alert('hacked')</script>`, every visitor runs that script.

**The fixes:**

1. **Never use `dangerouslySetInnerHTML`** — it's named that way for a reason
2. **React escapes by default** — `{text}` in JSX is automatically escaped
3. **Sanitize HTML that must be rendered** — use DOMPurify if you need rich text

```bash
npm install dompurify
```

```javascript
import DOMPurify from 'dompurify';

function Comment({ text }) {
  const sanitized = DOMPurify.sanitize(text);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
```

## 13.4 CORS — Cross-Origin Resource Sharing

By default, browsers block JavaScript from one origin (e.g., `https://myapp.com`) from making requests to another origin (e.g., `https://api.myapp.com`). This is called the **Same-Origin Policy**, and it prevents malicious sites from reading your API responses.

CORS is the mechanism that says "it's OK, this origin is allowed."

**The problem:**

```
Frontend: https://myapp.com
Backend:  https://api.myapp.com (different origin!)
```

Without CORS configuration, the browser blocks requests from the frontend.

**The fix in Express:**

```bash
npm install cors
```

```javascript
const cors = require('cors');

// Allow only your frontend
app.use(cors({
  origin: ['https://myapp.com', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true, // Allow cookies/auth headers
}));

// In development, you can allow everything (but never in production)
app.use(cors()); // DANGER: Allows all origins
```

**Never use `app.use(cors())` without options in production.** It allows any website to make requests to your API.

## 13.5 Rate Limiting

Rate limiting prevents a single user or IP from making too many requests too quickly. Without it:

- A bot can brute-force passwords by trying 1000 passwords per second
- A user can scrape your entire database by hitting your API 1000 times per second
- Your server can crash under a DDoS attack

**The fix — express-rate-limit:**

```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

// Global limiter — 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use(globalLimiter);

// Strict limiter for login endpoint — 5 attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});
app.post('/api/login', loginLimiter, loginHandler);
```

## 13.6 Helmet.js — Security Headers

Helmet.js sets various HTTP headers that prevent common attacks:

```bash
npm install helmet
```

```javascript
const helmet = require('helmet');
app.use(helmet());
```

With one line, Helmet sets headers like:

| Header | What It Prevents |
|--------|-----------------|
| `X-Content-Type-Options: nosniff` | MIME-type sniffing attacks |
| `X-Frame-Options: DENY` | Clickjacking (your site in an iframe) |
| `X-XSS-Protection: 1; mode=block` | XSS in older browsers |
| `Strict-Transport-Security` | Forces HTTPS |
| `Content-Security-Policy` | Controls what resources can load |

## 13.7 Input Validation

Always validate and sanitize user input on the backend:

```javascript
const validator = require('validator');

app.post('/api/users', (req, res) => {
  const { email, age, website } = req.body;

  // Check email is valid
  if (!validator.isEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Check age is a number in range
  if (!validator.isInt(String(age), { min: 0, max: 150 })) {
    return res.status(400).json({ error: 'Invalid age' });
  }

  // Normalize and validate URL
  if (website && !validator.isURL(website)) {
    return res.status(400).json({ error: 'Invalid URL' });
  }
});
```

**For complex validation, use Zod:**

```bash
npm install zod
```

```javascript
const { z } = require('zod');

const userSchema = z.object({
  email: z.string().email(),
  age: z.number().int().positive().max(150),
  website: z.string().url().optional(),
  role: z.enum(['user', 'admin']).default('user'),
});

app.post('/api/users', (req, res) => {
  const result = userSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues,
    });
  }
  // result.data is now fully validated and typed
  createUser(result.data);
});
```

---

## Key Takeaways

- SQL injection is prevented by using parameterized queries or an ORM — never concatenate user input into SQL.
- XSS is prevented by React's automatic escaping and never using `dangerouslySetInnerHTML` with untrusted data.
- CORS must be configured to allow only specific frontend origins, never `*` in production.
- Rate limiting prevents brute-force attacks and abuse — apply stricter limits to login endpoints.
- Helmet.js sets security headers with a single line of code.
- Always validate and sanitize all user input on the backend, never trust the frontend.

## Common Pitfalls

- ❌ Allowing all origins with `cors()` in production — a mistake that exposes your API to any website.
- ❌ Thinking "my app is too small for hackers to care about" — automated bots scan for vulnerabilities continuously.
- ❌ Only validating on the frontend — anyone can send raw HTTP requests to your API.
- ❌ Storing secrets (API keys, JWT secrets) in the code — use environment variables.
- ❌ Not rate-limiting login endpoints — attackers can brute-force passwords endlessly.
