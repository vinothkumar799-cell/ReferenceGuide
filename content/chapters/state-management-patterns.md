---
title: State Management Patterns
subtitle: React Context, Zustand, TanStack Query, and URL state
description: Master the state management landscape. Categorize state by concern, manage client state with Zustand, server state with TanStack Query, shareable state via URL params, and persisted state in localStorage.
estimatedTime: "3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 7 completed
  - Frontend development basics
learningObjectives:
  - Choose the right state category for each concern
  - Manage global client state with Zustand actions and selectors
  - Handle server state with TanStack Query caching and invalidation
  - Sync state to URL params for shareable bookmarks
  - Persist state to localStorage with hydration safety
  - Combine multiple state sources without conflicts
keyConcepts:
  - State Categorization (Server/Client/URL/Persisted)
  - React Context vs Zustand Tradeoffs
  - Zustand Store Design
  - TanStack Query Cache Strategy
  - Optimistic Updates
  - URL as Source of Truth
  - localStorage Persistence
  - Hydration Mismatch Prevention
---

## State Categorization

Every piece of data in your frontend falls into one of four categories:

| Category | Source of Truth | Examples | Lifespan |
|----------|----------------|----------|----------|
| **Server state** | Backend API | User list, posts, comments | As long as the server says |
| **Client state** | Browser memory | Theme, sidebar open, form input | Session or until dismissed |
| **URL state** | URL string | Search query, page number, filter | Until navigation |
| **Persisted state** | localStorage / IndexedDB | Draft, preferences, auth token | Across sessions |

The first rule of state management: **put state in the smallest scope possible**. Don't put a search filter in Zustand if it belongs in the URL. Don't put a theme toggle in TanStack Query if it belongs in localStorage.

## React Context — Built-In but Limited

React Context is good for truly global, rarely-changing values.

```tsx
import { createContext, useContext, useState, ReactNode } from 'react';

interface ThemeContextValue {
  theme: 'light' | 'dark';
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
```

**When to use Context:**
- Theme, locale, auth status
- Values that change infrequently
- Small provider trees (2-3 levels max)

**When NOT to use Context:**
- Frequently updating data (every keystroke, every animation frame)
- Deeply nested state (causes unnecessary re-renders)
- Complex state logic with multiple actions

## Zustand — Client State Done Right

Zustand is a minimal state management library that lives outside React's component tree, avoiding the re-render issues of Context.

### Basic Store

```typescript
import { create } from 'zustand';

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  total: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
  clear: () => set({ items: [] }),
  total: () => get().items.reduce((sum, i) => sum + i.price, 0),
}));

// Usage in components
function CartBadge() {
  const count = useCartStore((state) => state.items.length);
  return <span>{count} items</span>;
}

function CheckoutButton() {
  const { items, clear } = useCartStore();
  return (
    <button onClick={clear}>
      Checkout ({items.length} items)
    </button>
  );
}
```

### Selective Subscriptions

Zustand components only re-render when their selected slice changes:

```tsx
// ✅ Only re-renders when items.length changes
const count = useCartStore((s) => s.items.length);

// ❌ Re-renders on ANY state change
const { items } = useCartStore();
```

### Zustand Middleware

```typescript
import { persist } from 'zustand/middleware';

interface PreferencesStore {
  sidebarOpen: boolean;
  fontSize: number;
  toggleSidebar: () => void;
  setFontSize: (size: number) => void;
}

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      fontSize: 16,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setFontSize: (fontSize) => set({ fontSize }),
    }),
    { name: 'preferences' } // persists to localStorage
  )
);
```

### When to Use Zustand

- UI state (sidebar open/closed, active tab, modal visibility)
- Multi-step form data
- Complex client-side state shared across unrelated components
- Any state that would otherwise require prop drilling through many levels

## TanStack Query — Server State

Server state is fundamentally different from client state: it exists on the server, and your frontend is just a cache.

### Basic Setup

```typescript
import { QueryClient, QueryClientProvider, useQuery, useMutation } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,     // 1 minute before refetch
      gcTime: 1000 * 60 * 5,    // keep in cache for 5 minutes
      retry: 2,
      refetchOnWindowFocus: true,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

### Fetching Data

```typescript
interface User {
  id: string;
  name: string;
  email: string;
}

function useUser(id: string) {
  return useQuery<User>({
    queryKey: ['users', id],
    queryFn: () => fetch(`/api/users/${id}`).then((r) => r.json()),
    enabled: !!id, // don't fetch until id is available
  });
}

// Usage
function UserProfile({ userId }: { userId: string }) {
  const { data, isLoading, isError, error } = useUser(userId);

  if (isLoading) return <Spinner />;
  if (isError) return <Error message={error.message} />;
  return <ProfileCard user={data} />;
}
```

### Mutations and Cache Invalidation

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (user: Partial<User>) =>
      fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify(user),
      }).then((r) => r.json()),

    onSuccess: (updatedUser) => {
      // Invalidate the user query to refetch
      queryClient.invalidateQueries({ queryKey: ['users', updatedUser.id] });
      // Also invalidate the users list
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}
```

### Optimistic Updates

Update the UI immediately, then roll back if the server rejects.

```typescript
function useToggleTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (todo: Todo) =>
      fetch(`/api/todos/${todo.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ done: !todo.done }),
      }).then((r) => r.json()),

    onMutate: async (todo) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previous = queryClient.getQueryData(['todos']);

      queryClient.setQueryData(['todos'], (old: Todo[]) =>
        old.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t))
      );

      return { previous }; // pass to onError for rollback
    },

    onError: (err, todo, context) => {
      queryClient.setQueryData(['todos'], context?.previous);
    },
  });
}
```

### When to Use TanStack Query

- Any data fetched from a backend API
- Paginated lists
- Infinite scroll
- Real-time data with refetch intervals
- Data that needs caching across pages

## URL State — Shareable and Bookmarkable

The URL is the most underutilized state container. Search queries, filters, pagination, and active tabs belong here.

```typescript
'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useCallback } from 'react';

export function useFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const getFilter = useCallback(
    (key: string) => searchParams.get(key) || '',
    [searchParams]
  );

  const setFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchParams, router, pathname]
  );

  const clearFilters = useCallback(() => {
    router.push(pathname, { scroll: false });
  }, [router, pathname]);

  return { getFilter, setFilter, clearFilters };
}
```

**Rules for URL state:**
- Filters and sort order belong in the URL
- Current page number belongs in the URL
- Search query belongs in the URL
- Active tab may belong in the URL (if you want deep linking)
- Form input content does NOT belong in the URL

## Persisted State

State that must survive page refreshes and browser restarts belongs in localStorage.

### Hydration-Safe Pattern

```typescript
'use client';

import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const item = localStorage.getItem(key);
      if (item) setStoredValue(JSON.parse(item));
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
    }
    setHydrated(true);
  }, [key]);

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue, hydrated] as const;
}
```

**What to persist:**
- User preferences (theme, font size)
- Draft content
- Auth tokens (securely)
- Recently viewed items (cache)

**What NOT to persist:**
- Sensitive data (use httpOnly cookies instead)
- Large datasets
- Data that exists on the server

## Combining Patterns

Real apps use all four patterns together:

```tsx
// State architecture for a real app
// Server state — TanStack Query
const { data: posts } = useQuery({ queryKey: ['posts'], queryFn: fetchPosts });

// URL state — search params
const { getFilter, setFilter } = useFilters();
const search = getFilter('q');

// Client state — Zustand
const { sidebarOpen, toggleSidebar } = useUIStore();

// Persisted state — localStorage
const [draft, setDraft] = useLocalStorage('new-post-draft', '');

// Derived state — no library needed
const filteredPosts = useMemo(
  () => posts?.filter((p) => p.title.includes(search)),
  [posts, search]
);
```

## Decision Tree

```
Is this state fetched from a server API?
  ├── Yes → Use TanStack Query
  └── No → Is it needed by unrelated components?
       ├── Yes → Is it UI state (toggles, forms)?
       │    ├── Yes → Use Zustand
       │    └── No  → Use React Context (rare, auth/theme)
       └── No → Is it shareable/bookmarkable?
            ├── Yes → Use URL search params
            └── No → Should it persist across sessions?
                 ├── Yes → Use localStorage
                 └── No → Use useState (local component state)
```

## Verification

```bash
# Check Zustand store actions
curl http://localhost:3000/api/__zustand

# Verify URL state persists on navigation
npx playwright test tests/url-state.spec.ts

# Check localStorage hydration
npx playwright test tests/localstorage-hydration.spec.ts
```
