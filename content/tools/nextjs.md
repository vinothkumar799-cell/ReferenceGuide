---
title: Next.js 14
category: Frontend
difficulty: Intermediate
---

# Next.js 14

## What It Is

Next.js 14 is a **React framework for production** built by Vercel. It extends React with a full-featured backend, file-based routing, build optimizations, and deployment infrastructure. Version 14 introduced the stable **App Router** (built on React Server Components), making it the recommended way to build new Next.js applications.

## Why It's Used in the Textbook

Next.js is the primary framework used throughout the textbook for building the companion application — an AI-assisted study platform. It is introduced in **Chapter 6 (Frontend Development with AI)** as the foundation for the book's example project. Every architectural decision — server components for data fetching, route handlers for API endpoints, layouts for persistent UI — is demonstrated through Next.js.

## Key Concepts

### 1. App Router

The App Router is a new routing paradigm built on the `app/` directory. It supports **nested layouts**, **loading states**, **error boundaries**, and **server components by default**. Every folder inside `app/` maps to a URL segment.

```tsx
// app/dashboard/page.tsx — renders at /dashboard
export default function DashboardPage() {
  return <h1>Dashboard</h1>
}
```

Special files in the App Router:

| File     | Purpose                      |
|----------|------------------------------|
| `page`   | Unique route UI              |
| `layout` | Shared UI across children    |
| `loading`| Loading UI (Suspense)        |
| `error`  | Error boundary UI            |
| `route`  | API endpoint                 |

### 2. Server Components vs Client Components

**Server Components** run on the server, are rendered once, and send zero JavaScript to the client. They can directly access databases, file systems, and backend APIs.

```tsx
// app/chapters/page.tsx — Server Component (default)
import { getChapters } from '@/lib/chapters'

export default async function ChaptersPage() {
  const chapters = await getChapters()   // runs on server
  return <ul>{chapters.map(c => <li key={c.slug}>{c.title}</li>)}</ul>
}
```

**Client Components** are interactive components that run in the browser. You opt into them with the `"use client"` directive.

```tsx
// app/components/Counter.tsx — Client Component
"use client"
import { useState } from 'react'

export function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>
}
```

**Rule of thumb**: default to Server Components. Only add `"use client"` when you need interactivity (event handlers, hooks, browser APIs).

### 3. SSR, SSG, and ISR

Next.js supports multiple rendering strategies:

| Strategy | Acronym | When It Renders | Use Case |
|----------|---------|-----------------|----------|
| Static Site Generation | SSG | At build time | Blog posts, marketing pages |
| Server-Side Rendering | SSR | On every request | Personalised dashboards |
| Incremental Static Regeneration | ISR | On demand / revalidation | Content that changes periodically |

```tsx
// ISR — revalidate every 60 seconds
export const revalidate = 60

export default async function Page() {
  const data = await fetch('https://api.example.com/posts')
  const posts = await data.json()
  return <PostList posts={posts} />
}
```

### 4. Route Handlers

Route handlers let you create API endpoints inside the App Router. They replace the old `pages/api/` directory.

```tsx
// app/api/chapter-content/route.ts
import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('slug')

  if (!slug) {
    return NextResponse.json({ error: 'Missing slug' }, { status: 400 })
  }

  const content = await readFile(
    path.join(process.cwd(), 'content', 'chapters', `${slug}.md`),
    'utf-8'
  )

  return NextResponse.json({ content })
}
```

Supported HTTP methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`.

### 5. Middleware

Middleware runs **before** a request is completed and can rewrite, redirect, or add headers.

```tsx
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const theme = request.cookies.get('theme')
  const response = NextResponse.next()

  if (!theme) {
    response.cookies.set('theme', 'dark')
  }

  return response
}

export const config = {
  matcher: '/:path*',
}
```

### 6. Layouts

Layouts persist across navigations and do not re-render. They are defined by a `layout.tsx` file in any segment.

```tsx
// app/layout.tsx — root layout
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI-Assisted Study Platform',
  description: 'Companion app for the AI-Agent Textbook',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <nav>{/* shared navigation */}</nav>
        <main>{children}</main>
      </body>
    </html>
  )
}
```

Nested layouts are created by placing a `layout.tsx` inside subdirectories:

```
app/
├── layout.tsx           // applies to /
├── dashboard/
│   ├── layout.tsx       // applies to /dashboard/*
│   └── settings/
│       └── page.tsx     // wrapped by both layouts
└── page.tsx
```

## Basic Usage Example

The textbook companion app uses Next.js to serve chapter content, handle search, and render dynamic chapter pages with code highlighting and navigation.

```tsx
// app/chapters/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { CHAPTERS } from '@/lib/chapters'
import ChapterContent from '@/components/ChapterContent'
import ChapterNavigation from '@/components/ChapterNavigation'

export async function generateStaticParams() {
  return CHAPTERS.map((chapter) => ({ slug: chapter.slug }))
}

export default async function ChapterPage({
  params,
}: {
  params: { slug: string }
}) {
  const chapter = CHAPTERS.find((c) => c.slug === params.slug)
  if (!chapter) notFound()

  return (
    <div className="max-w-3xl mx-auto py-8">
      <ChapterNavigation currentSlug={chapter.slug} />
      <ChapterContent slug={chapter.slug} />
    </div>
  )
}
```

## Related Tools

- **TypeScript** — Next.js has first-class TypeScript support. Pages and components are typed with `NextPage`, `Metadata`, etc.
- **Tailwind CSS** — The textbook companion app uses Tailwind for styling via the `cn()` utility from `@/lib/utils`.
- **shadcn/ui** — Pre-built, accessible components installed into the project's components directory.
- **TanStack Query** — Used alongside Next.js for client-side data fetching when server components aren't suitable.
