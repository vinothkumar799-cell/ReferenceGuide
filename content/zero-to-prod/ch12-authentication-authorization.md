---
title: Authentication & Authorization
subtitle: bcrypt, JWT Tokens, OAuth2, and Middleware
description: Secure your application. Hash passwords with bcrypt, issue stateless JWT tokens, implement "Login with Google" via OAuth2, and protect routes using Express middleware.
estimatedTime: "3-4 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 10-11 completed
  - API building experience
learningObjectives:
  - Hash passwords securely using bcrypt
  - Issue and verify JSON Web Tokens (JWT)
  - Protect API routes with authentication middleware
  - Implement "Login with Google" using OAuth2
  - Understand sessions vs. tokens trade-offs
keyConcepts:
  - Authentication vs. Authorization
  - bcrypt Password Hashing
  - JSON Web Tokens (JWT)
  - OAuth2 Flow (Google Login)
  - Express Middleware for Route Protection
  - Sessions vs. Tokens
---

# Chapter 12: Authentication & Authorization

## 12.1 The Concert Venue Analogy

Imagine you're going to a concert:

- **Authentication (AuthN)** is the ticket booth at the entrance — "Who are you? Show me your ID and ticket." It confirms your identity.
- **Authorization (AuthZ)** is the security guard at different sections — "Your ticket is for General Admission, not VIP. You can't go backstage." It determines what you're allowed to do.

Authentication = Identity verification. Authorization = Permission enforcement.

## 12.2 Password Hashing with bcrypt

Never store passwords in plain text. If your database is breached, plain text passwords are a disaster.

**Hashing** turns a password into a scrambled string that can't be reversed:

```
"myPassword123" → $2b$12$LJ3m4ys3Lk0TSwHnbfOMiO./m6mJc9uX7zQnLkU5f3p.tG
```

Even if a hacker steals the database, they can't turn the hash back into the password.

**bcrypt** is the most popular hashing library for Node.js:

```bash
npm install bcryptjs
```

**Registering a user (hashing the password):**

```javascript
const bcrypt = require('bcryptjs');
const saltRounds = 12; // Higher = more secure but slower

async function registerUser(email, password) {
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  // Store { email, password: hashedPassword } in database
  await db.users.insert({ email, password: hashedPassword });
}
```

**Logging in (comparing passwords):**

```javascript
async function loginUser(email, password) {
  const user = await db.users.findByEmail(email);
  if (!user) return null;

  const match = await bcrypt.compare(password, user.password);
  if (!match) return null; // "Invalid email or password"

  return user;
}
```

**Why bcrypt instead of SHA-256?** bcrypt is deliberately slow (takes ~250ms per hash). SHA-256 is fast (~1 microsecond). Speed is good for performance but bad for security — a hacker with SHA-256 can try billions of passwords per second. With bcrypt, they're limited to a few thousand.

## 12.3 JSON Web Tokens (JWT)

Once a user logs in, how does the server remember them on the next request? A JWT is like a **stamped hand** at a concert — it proves you already passed through the ticket booth.

A JWT has three parts:

```
Header.Payload.Signature

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJ1c2VyIn0.abc123signature
```

- **Header** — Metadata (algorithm type)
- **Payload** — The data (user ID, role, expiration time)
- **Signature** — Verifies the token hasn't been tampered with

```bash
npm install jsonwebtoken
```

**Creating a JWT (on login):**

```javascript
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

function generateToken(user) {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d', // Token expires in 7 days
  });
}
```

**Verifying a JWT (on protected routes):**

```javascript
function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded; // { userId: 1, email: "...", role: "...", iat: ..., exp: ... }
  } catch (error) {
    return null; // Token is invalid or expired
  }
}
```

## 12.4 Auth Middleware for Route Protection

Create a middleware that checks the JWT and attaches the user to the request:

```javascript
// middleware/auth.js
const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info to request
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { authenticate };
```

**Using it to protect routes:**

```javascript
const { authenticate } = require('./middleware/auth');

// Public route — anyone can access
app.post('/api/login', loginHandler);

// Protected route — must be logged in
app.get('/api/profile', authenticate, getProfileHandler);

// Role-based — must be admin
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

app.delete('/api/users/:id', authenticate, authorize('admin'), deleteUserHandler);
```

## 12.5 The Complete Login Flow

```
FRONTEND                    BACKEND                     DATABASE
   |                           |                           |
   |-- POST /api/login ------> |                           |
   |   { email, password }    |                           |
   |                           |-- SELECT * FROM users --> |
   |                           |   WHERE email = 'x'      |
   |                           |<-- { id, hash, ... } --- |
   |                           |                           |
   |                           | bcrypt.compare(password, hash)
   |                           | jwt.sign({ userId: id })
   |                           |                           |
   |<-- { token: "eyJ..." } --|                           |
   |                           |                           |
   |-- GET /api/profile ----->|                           |
   |   Authorization:         | jwt.verify(token)         |
   |   Bearer eyJ...          | SELECT * FROM users       |
   |                           | WHERE id = decoded.userId|
   |<-- { user data } --------|                           |
```

## 12.6 OAuth2 — "Login with Google"

OAuth2 lets users log in with their Google, GitHub, or Facebook account instead of creating a new username/password.

**How it works (simplified):**

1. User clicks "Login with Google"
2. They're redirected to Google's login page
3. Google asks "MyApp wants to see your email address. Allow?"
4. User says yes
5. Google redirects back with a temporary code
6. Your backend exchanges the code for an access token
7. Your backend uses the token to fetch the user's email and name
8. Your backend creates a local account (or logs them in if existing)

**Using Passport.js for OAuth2:**

```bash
npm install passport passport-google-oauth20
```

```javascript
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/api/auth/google/callback',
}, async (accessToken, refreshToken, profile, done) => {
  const { id, emails, displayName } = profile;
  let user = await db.users.findByGoogleId(id);

  if (!user) {
    user = await db.users.create({
      googleId: id,
      email: emails[0].value,
      name: displayName,
    });
  }

  const token = generateToken(user);
  done(null, { user, token });
}));
```

**Frontend flow:**

```jsx
function LoginPage() {
  return (
    <div>
      <button onClick={() => window.location.href = '/api/auth/google'}>
        Login with Google
      </button>
    </div>
  );
}
```

## 12.7 Sessions vs. Tokens

| Sessions | Tokens (JWT) |
|----------|-------------|
| Server stores session data in memory/database | Client stores the token |
| Session ID cookie sent with every request | Token sent in Authorization header |
| Server can revoke sessions instantly | Token valid until expiration (can't be revoked) |
| More server memory required | Stateless — no server storage needed |
| Good for traditional web apps | Good for APIs and SPAs |
| Harder to scale horizontally | Easier to scale |

**Verdict:** Use JWT tokens for APIs (which you're building). Use sessions if you're building a traditional server-rendered web app.

---

## Key Takeaways

- Authentication verifies identity; authorization controls access.
- bcrypt hashes passwords with salt rounds — never store plain text.
- JWTs are stateless tokens containing user info and an expiration time.
- Auth middleware protects routes by checking the token before the handler runs.
- OAuth2 lets users log in with existing accounts (Google, GitHub, etc.).
- Store the JWT_SECRET in environment variables, never in your code.

## Common Pitfalls

- ❌ Storing passwords in plain text — the most critical security mistake.
- ❌ Not using environment variables for the JWT_SECRET — committing it to Git exposes every user.
- ❌ Setting JWT expiration too far (e.g., never) — use 7-30 days max with refresh tokens.
- ❌ Returning "User not found" vs. "Wrong password" separately — always say "Invalid credentials."
- ❌ Storing JWT in localStorage without understanding XSS risks — httpOnly cookies are safer.
