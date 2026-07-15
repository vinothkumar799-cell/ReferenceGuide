---
title: NextAuth.js
category: Backend
difficulty: Intermediate
---

## What it is

NextAuth.js (also known as Auth.js) is an open-source authentication library built specifically for Next.js applications. It provides a complete authentication solution out of the box — supporting JWT-based sessions, database sessions, OAuth providers (Google, GitHub, Discord, etc.), email (magic links), and credentials-based login. It abstracts away most of the complexity of secure auth flows: CSRF protection, token rotation, session persistence, and middleware-based route protection all come built-in.

The library exposes a single `[...nextauth]` API route that handles sign-in, sign-out, callback, and session endpoints, plus client-side React hooks (`useSession`, `signIn`, `signOut`) and a server-side `getServerSession` helper.

## Why it's used in the textbook

NextAuth.js is covered in **Chapter 5** (Backend Patterns) and **Chapter 6** (Full-Stack Integration). The textbook uses it to show:

- How to add authentication to a Next.js app with minimal configuration.
- The difference between **JWT sessions** (stateless, no DB needed) and **database sessions** (persistent, revocable).
- How to integrate with external OAuth providers (social login) vs. a custom credentials provider.
- How to protect API routes and pages using **middleware**.
- How to read the authenticated user's data inside Server Components and Route Handlers.

## Key concepts explained simply

### JWT Tokens

A **JSON Web Token** is a self-contained, cryptographically signed token that encodes the user's identity and optionally additional claims. NextAuth.js issues JWTs for session tokens by default. The token is stored in a cookie and sent with every request. The server verifies the signature using a secret (defined via `NEXTAUTH_SECRET`) — no database lookup is required for session validation.

```typescript
// Default JWT payload structure (simplified)
{
  sub: "user_abc123",
  name: "Alice",
  email: "alice@example.com",
  picture: "https://...",
  iat: 1690000000,
  exp: 1690086400
}
```

### OAuth Providers

OAuth is a delegation protocol: instead of handling passwords, you let a trusted third party (Google, GitHub, etc.) verify the user's identity. NextAuth.js ships with built-in providers for dozens of services. You configure each with a `clientId` and `clientSecret` obtained from the provider's developer console.

```typescript
import GoogleProvider from 'next-auth/providers/google';

providers: [
  GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  }),
],
```

When a user clicks "Sign in with Google", NextAuth redirects them to Google's consent screen, receives an authorization code on the callback URL, exchanges it for an access token, fetches the user's profile, and creates a session — all inside the same request cycle.

### Session Management

NextAuth supports two session strategies:

- **`jwt`** (default) — The session is encoded into a JWT and stored in a cookie. No database hits on every request. Fast but sessions cannot be revoked server-side (other than changing the secret).
- **`database`** — The session ID is stored in a cookie, and the actual session data lives in a `Session` table in your database. Each request fetches the session from the DB. Slightly slower but sessions can be invalidated immediately.

You select the strategy in the `authOptions`:

```typescript
export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  // or
  session: { strategy: 'database' },
};
```

### Credentials Auth

The **Credentials** provider lets users sign in with an email/password (or any custom form). Unlike OAuth providers, you must write a custom `authorize` function that validates the credentials (e.g., by checking a bcrypt hash in your database).

```typescript
import CredentialsProvider from 'next-auth/providers/credentials';

providers: [
  CredentialsProvider({
    name: 'Email & Password',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      const user = await db.user.findUnique({
        where: { email: credentials.email },
      });
      if (!user || !bcrypt.compareSync(credentials.password, user.password)) {
        return null;
      }
      return { id: user.id, name: user.name, email: user.email };
    },
  }),
],
```

### Middleware

NextAuth provides a `getToken` helper and a middleware wrapper to protect routes at the edge (before they hit a page or API handler). You export a `config.matcher` to specify which paths require authentication.

```typescript
// src/middleware.ts
export { default } from 'next-auth/middleware';

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*'],
};
```

Unauthenticated requests to these routes are automatically redirected to the sign-in page.

## Basic usage example with code

### 1. Install

```bash
npm install next-auth
```

### 2. Set environment variables

```env
# .env.local
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-min-32-chars
GITHUB_ID=your_github_oauth_client_id
GITHUB_SECRET=your_github_oauth_client_secret
```

Generate a secret: `openssl rand -base64 32` or `npx auth secret`.

### 3. Create the auth route handler

```typescript
// src/app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';
import CredentialsProvider from 'next-auth/providers/credentials';

const handler = NextAuth({
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Replace with your own DB lookup + bcrypt compare
        const user = { id: '1', name: 'Alice', email: 'alice@example.com' };
        if (credentials?.email === user.email && credentials?.password === 'pass') {
          return user;
        }
        return null;
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/auth/signin',
  },
});

export { handler as GET, handler as POST };
```

### 4. Wrap the app with a SessionProvider

```typescript
// src/app/providers.tsx
'use client';

import { SessionProvider } from 'next-auth/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

```typescript
// src/app/layout.tsx
import { Providers } from './providers';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### 5. Use the session in a client component

```typescript
// src/app/dashboard/page.tsx
'use client';

import { useSession, signIn, signOut } from 'next-auth/react';

export default function Dashboard() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <p>Loading...</p>;
  if (status === 'unauthenticated') {
    return <button onClick={() => signIn()}>Sign in</button>;
  }

  return (
    <div>
      <p>Welcome, {session?.user?.name}</p>
      <button onClick={() => signOut()}>Sign out</button>
    </div>
  );
}
```

### 6. Access the session on the server

```typescript
// src/app/page.tsx (Server Component)
import { getServerSession } from 'next-auth';
import { authOptions } from './api/auth/[...nextauth]/route';

export default async function Home() {
  const session = await getServerSession(authOptions);

  return (
    <div>
      {session ? (
        <p>Signed in as {session.user?.email}</p>
      ) : (
        <p>Not signed in</p>
      )}
    </div>
  );
}
```

### 7. Protect an API route

```typescript
// src/app/api/protected/route.ts
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({ secret: 'data', user: session.user });
}
```

## Related tools mentioned in the textbook

- **bcrypt** — Used inside the Credentials `authorize` callback to hash and compare passwords. Covered in Chapter 5 alongside password storage patterns.
- **Prisma** — Used as the database ORM when NextAuth's database session strategy is enabled. The `@next-auth/prisma-adapter` bridges Prisma models to NextAuth's user/session/account tables. Prisma is covered in Chapter 5.
- **JWT (jsonwebtoken)** — The underlying token format that NextAuth uses for stateless sessions. The textbook explains JWT structure and validation in Chapter 5.
- **Middleware (Next.js)** — NextAuth's middleware integration is covered alongside Next.js middleware patterns in Chapter 6.
- **Hono** — An alternative backend framework mentioned in Chapter 5 where you might implement custom auth outside of Next.js.
