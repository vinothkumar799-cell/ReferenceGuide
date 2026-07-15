---
title: TanStack Query
category: Frontend
difficulty: Intermediate
---

# TanStack Query

## What It Is

TanStack Query (formerly React Query) is a **server state management library** for React applications. It handles fetching, caching, synchronising, and updating server data with zero configuration required. Unlike global state managers (Redux, Zustand) that store arbitrary client state, TanStack Query is purpose-built for asynchronous server data — it manages caching, background refetching, loading/error states, and cache invalidation automatically.

## Why It's Used in the Textbook

TanStack Query is introduced in **Chapter 6 (Frontend Development with AI)** as the solution for client-side data fetching in the textbook companion app. While Next.js Server Components handle most server-side data fetching, some parts of the app (like the search feature and interactive progress tracking) require client-side fetching. TanStack Query provides the caching, refetching, and optimistic update patterns needed for a smooth user experience.

## Key Concepts

### 1. Server State vs Client State

**Server state** is data stored on a remote server (database, API) that your UI needs to display. It comes with challenges that client state (like form inputs or toggle values) does not have:

- Asynchronous fetching
- Staleness — data can become outdated
- Multiple consumers may need the same data
- Mutations need to be reflected across the UI

TanStack Query treats server state as a **cache** (not a source of truth) and manages synchronisation with the server.

```typescript
// Client state — simple, synchronous
const [isOpen, setIsOpen] = useState(false)

// Server state — async, cached, needs invalidation
const { data, isLoading, error } = useQuery({
  queryKey: ['chapters'],
  queryFn: () => fetchChapters(),
})
```

### 2. Caching

TanStack Query caches query results and serves them instantly on subsequent requests. The cache is keyed by the `queryKey` array.

```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['chapters'],
  queryFn: async () => {
    const res = await fetch('/api/chapters')
    if (!res.ok) throw new Error('Failed to fetch')
    return res.json()
  },
})
```

Cache behaviour is controlled by configuration:

| Option            | Default   | Description                              |
|-------------------|-----------|------------------------------------------|
| `staleTime`       | `0`       | How long data stays "fresh" before refetch |
| `gcTime`          | `5 * 60 * 1000` (5 min) | How long inactive data stays in cache |
| `refetchOnWindowFocus` | `true` | Refetches when user returns to the tab  |
| `retry`           | `3`       | Number of retry attempts on failure      |

```typescript
// Custom caching — data stays fresh for 5 minutes
useQuery({
  queryKey: ['chapters', slug],
  queryFn: () => fetchChapterContent(slug),
  staleTime: 5 * 60 * 1000,
  gcTime: 10 * 60 * 1000,
})
```

### 3. Auto Refetch

TanStack Query automatically refetches data based on staleness and window focus. This keeps the UI synchronised with the server without manual intervention.

```typescript
// The textbook search page auto-refetches when the query changes
function useChapterSearch(query: string) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      if (!query) return []
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      return res.json()
    },
    enabled: query.length > 0,   // only fetch when there's a search query
    staleTime: 30 * 1000,        // result is fresh for 30 seconds
  })
}
```

### 4. Mutations

Mutations create, update, or delete server data. Unlike queries (which are declarative), mutations are imperative actions triggered by the user.

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'

function useUpdateProgress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ slug, progress }: { slug: string; progress: number }) => {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, progress }),
      })
      if (!res.ok) throw new Error('Failed to update')
      return res.json()
    },
    onSuccess: () => {
      // Invalidate related queries so they refetch
      queryClient.invalidateQueries({ queryKey: ['progress'] })
    },
  })
}
```

Mutation lifecycle callbacks:

| Callback       | When It Fires                        |
|----------------|--------------------------------------|
| `onMutate`     | Before the mutation executes         |
| `onSuccess`    | After a successful response          |
| `onError`      | After an error response              |
| `onSettled`    | After either success or error        |

### 5. Query Invalidation

Invalidation tells TanStack Query that cached data is no longer valid and should be refetched. It is the primary mechanism for keeping the UI in sync after mutations.

```typescript
const queryClient = useQueryClient()

// Invalidate a single query
queryClient.invalidateQueries({ queryKey: ['chapters'] })

// Invalidate all queries matching a prefix
queryClient.invalidateQueries({ queryKey: ['search'] })

// Invalidate and force refetch immediately
queryClient.invalidateQueries({
  queryKey: ['chapter', slug],
  refetchType: 'active',
})
```

### 6. Optimistic Updates

Optimistic updates update the UI **before** the server confirms the mutation, making the app feel instant. If the server request fails, the update is rolled back.

```typescript
function useUpdateProgressOptimistic() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ slug, progress }: { slug: string; progress: number }) => {
      const res = await fetch('/api/progress', {
        method: 'POST',
        body: JSON.stringify({ slug, progress }),
      })
      if (!res.ok) throw new Error('Failed')
      return res.json()
    },
    onMutate: async ({ slug, progress }) => {
      // Cancel outgoing refetches to avoid overwriting
      await queryClient.cancelQueries({ queryKey: ['progress', slug] })

      // Snapshot previous value
      const previous = queryClient.getQueryData(['progress', slug])

      // Optimistically update cache
      queryClient.setQueryData(['progress', slug], progress)

      // Return snapshot for rollback
      return { previous }
    },
    onError: (_err, { slug }, context) => {
      // Rollback to previous value on error
      queryClient.setQueryData(['progress', slug], context?.previous)
    },
    onSettled: (_data, _err, { slug }) => {
      // Always refetch to ensure server-client sync
      queryClient.invalidateQueries({ queryKey: ['progress', slug] })
    },
  })
}
```

## Basic Usage Example

Setting up TanStack Query in the textbook companion app:

```tsx
// app/providers.tsx — wrap the app with QueryClientProvider
"use client"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}
```

```tsx
// Usage in a chapter search component
"use client"
import { useQuery } from '@tanstack/react-query'

interface SearchResult {
  slug: string
  title: string
  excerpt: string
}

export function ChapterSearch({ query }: { query: string }) {
  const { data, isLoading, error } = useQuery<SearchResult[]>({
    queryKey: ['search', query],
    queryFn: async () => {
      const res = await fetch(`/api/chapter-content?q=${query}`)
      if (!res.ok) throw new Error('Search failed')
      return res.json()
    },
    enabled: query.length >= 2,
  })

  if (isLoading) return <p>Searching...</p>
  if (error) return <p>Search failed: {error.message}</p>

  return (
    <ul>
      {data?.map((result) => (
        <li key={result.slug}>
          <a href={`/chapters/${result.slug}`}>
            <strong>{result.title}</strong>
            <p>{result.excerpt}</p>
          </a>
        </li>
      ))}
    </ul>
  )
}
```

## Related Tools

- **Next.js** — TanStack Query complements Next.js by handling client-side data fetching that Server Components cannot cover (e.g., search-as-you-type, real-time updates).
- **TypeScript** — The textbook uses generics (`useQuery<T>`) for type-safe query responses. Mutation variables and responses are also fully typed.
- **shadcn/ui** — TanStack Query's loading/error states drive conditional rendering of shadcn/ui components (skeletons, error alerts, etc.).
- **Zustand** — Mentioned in the textbook as a client state manager that pairs with TanStack Query. Use Zustand for UI state (modals, sidebar open/close) and TanStack Query for server data.
