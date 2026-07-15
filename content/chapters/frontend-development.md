---
title: Frontend Development with AI
subtitle: Next.js, Server Components, Forms, Styling, Accessibility & E2E
description: Build production-grade frontends using AI agents — Next.js 14 App Router with Server Components, TanStack Query for server state, React Hook Form + Zod for forms, shadcn/ui + Tailwind component composition, WCAG 2.1 AA accessibility, Core Web Vitals optimization, and Playwright E2E testing.
estimatedTime: "3-4 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-5 completed
  - Node.js 20+ installed
  - Backend API from Chapter 5 running
  - Basic React knowledge (components, hooks)
  - Kilo Code or equivalent AI agent configured
learningObjectives:
  - Architect a Next.js 14 App Router project with Server and Client Components
  - Manage server state with TanStack Query (React Query)
  - Build accessible, validated forms with React Hook Form + Zod
  - Compose UI components using shadcn/ui + Tailwind CSS
  - Meet WCAG 2.1 AA accessibility standards
  - Optimize for Core Web Vitals (LCP < 2.5s, CLS < 0.1)
  - Write Playwright E2E tests covering critical user flows
keyConcepts:
  - Next.js 14 App Router
  - Server Components vs Client Components
  - TanStack Query (React Query)
  - React Hook Form + Zod
  - shadcn/ui Component Library
  - Tailwind CSS Utility Classes
  - WCAG 2.1 AA Accessibility
  - Core Web Vitals (LCP, FID, CLS)
  - Playwright E2E Testing
  - Component Composition Pattern
---

# Chapter 8: Frontend Development with AI

## Next.js, Server Components, Forms, Styling, Accessibility & E2E

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Architect a Next.js 14 App Router project with Server and Client Components
- ✅ Manage server state with TanStack Query (React Query)
- ✅ Build accessible, validated forms with React Hook Form + Zod
- ✅ Compose UI components using shadcn/ui + Tailwind CSS
- ✅ Meet WCAG 2.1 AA accessibility standards
- ✅ Optimize for Core Web Vitals (LCP < 2.5s, CLS < 0.1)
- ✅ Write Playwright E2E tests covering critical user flows

---

### ⏱️ Time Estimate: 3-4 hours

### 📋 Prerequisites
- Chapters 1-5 completed
- Node.js 20+ installed and verified
- Backend API from Chapter 5 running on `localhost:3001`
- Basic React knowledge (components, hooks, props)
- Kilo Code or equivalent AI agent configured

---

## 6.1 The Frontend AI Agent Mindset

A frontend AI agent is like a **master interior designer** — given a floor plan (design mockup) and a materials catalog (component library), they build beautiful, functional spaces that everyone can use.

```
┌──────────────────────────────────────────────────────────────────┐
│                   FRONTEND AI AGENT = INTERIOR DESIGNER          │
├──────────────────┬────────────────────┬──────────────────────────┤
│   DESIGN SYSTEM  │   COMPONENT        │   ACCESSIBILITY          │
│   (Blueprint)    │   COMPOSITION      │   (Universal Design)     │
│                  │                    │                          │
│  • shadcn/ui     │  • Server first    │  • WCAG 2.1 AA          │
│  • Tailwind      │  • Client islands  │  • Keyboard nav          │
│  • Design tokens │  • Composition     │  • Screen readers        │
│  • Dark mode     │  • Props API       │  • Color contrast        │
└──────────────────┴────────────────────┴──────────────────────────┘
```

### The Component Mental Model

| Layer | Technology | AI Responsibility |
|-------|------------|------------------|
| **Data Layer** | TanStack Query | Fetch, cache, mutate server state |
| **Form Layer** | React Hook Form + Zod | User input, validation, submission |
| **UI Layer** | shadcn/ui + Tailwind | Visual components, layout, responsive |
| **Page Layer** | Next.js App Router | Routes, layouts, loading states |
| **Test Layer** | Playwright | E2E user flows, a11y checks |

### AI Agent Role: **Frontend Engineer**
> *"I build the dining room. Given a Figma design and an API contract, I produce accessible, performant, responsive React components. I compose shadcn/ui primitives, wire up TanStack Query, validate forms with Zod, and test everything with Playwright."*

---

## 6.2 Next.js 14 App Router Architecture

### Server Components vs Client Components

```
"use server" (default)                  "use client"
────────────────────────                ─────────────────
Runs on server                          Runs in browser
No JavaScript sent to client            Interactive (hooks, events)
Direct database access                  useEffect, useState
Can import Server Components            TanStack Query, React Hook Form
Better for SEO                          Can't import Server Components
Lower client bundle                     Higher bundle cost

┌─────────────────────────────────────────────────────────┐
│                  PAGE (Server Component)                 │
│  Fetches initial data, SEO metadata                     │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────┐   │
│  │  <SearchBar /> (Client Component)                │   │
│  │  Needs useState for input, TanStack Query        │   │
│  └──────────────────────────────────────────────────┘   │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │  <TaskList /> (Client Component)                 │   │
│  │  Needs TanStack Query for data fetching          │   │
│  ├──────────────────────────────────────────────────┤   │
│  │  ┌────────────────────────────────────────────┐  │   │
│  │  │  <TaskCard /> (Server Component)           │  │   │
│  │  │  Just renders props — no interactivity     │  │   │
│  │  └────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### AI Prompt for App Router Setup

```
Act as a Senior Frontend Engineer. Set up a Next.js 14 project with App Router.

Requirements:
- Next.js 14 with TypeScript (strict mode)
- App Router with (dashboard) route group
- Root layout with metadata, inter font, Toaster
- Loading.tsx with skeleton for each route segment
- Error.tsx with retry button for each route segment
- Not-found.tsx custom 404 page
- Middleware for protected routes (check auth cookie)
- API client setup (fetch wrapper with auth headers)
- Dark mode support via next-themes

Generate: npx create-next-app output + all config files + layout + middleware.
```

---

## 6.3 TanStack Query for Server State

### Why TanStack Query?

Manual fetch + useState + useEffect leads to **loading/error race conditions, stale data, and caching bugs**. TanStack Query gives you:

| Problem | TanStack Query Solution |
|---------|------------------------|
| Loading state | `isLoading`, `isFetching` booleans |
| Error handling | `error`, `isError` with retry logic |
| Caching | Stale-while-revalidate, background refetch |
| Pagination | `keepPreviousData`, `getNextPageParam` |
| Optimistic updates | `onMutate` rollback |
| Cache invalidation | `queryClient.invalidateQueries` |

### Setup

```tsx
// src/lib/providers.tsx
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,        // 1 min before refetch
          retry: 2,                      // retry twice on failure
          refetchOnWindowFocus: true,    // refetch when tab becomes active
        },
      },
    })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

### Custom Hook Pattern

```tsx
// src/hooks/use-tasks.ts
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import type { Task, TasksResponse } from '@/types'

export function useTasks(filters?: { status?: string }) {
  return useQuery<TasksResponse>({
    queryKey: ['tasks', filters],
    queryFn: () => api.get('/tasks', { params: filters }),
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { title: string; description?: string }) =>
      api.post('/tasks', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.delete(`/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
```

### AI Prompt for TanStack Query

```
Generate TanStack Query hooks for this API:
[paste OpenAPI spec or list of endpoints]

For each endpoint, create a hook that:
- Uses proper queryKey conventions ([resource, params])
- Has TypeScript generics for request/response types
- Handles loading, error, empty, and success states
- Includes staleTime, retry, refetchOnWindowFocus config

Also create:
- apiClient.ts with fetch wrapper (base URL, auth headers, error handling)
- useTasks.ts with useTasks, useTask, useCreateTask, useUpdateTask, useDeleteTask
- Optimistic update for useUpdateTask (rollback on error)
- Infinite scroll hook for paginated endpoints
```

---

## 6.4 React Hook Form + Zod

### Form Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Form Pattern                             │
│                                                              │
│  Zod Schema ⇢ Form Schema (type inference)                   │
│       │                                                     │
│       ▼                                                     │
│  useForm<SchemaType>({ resolver: zodResolver(schema) })      │
│       │                                                     │
│       ├── register("fieldName") → { onChange, onBlur, ref } │
│       ├── formState.errors → { fieldName: { message } }     │
│       └── handleSubmit(onValid, onInvalid)                  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  <FormField                                         │   │
│  │    control={form.control}                           │   │
│  │    name="title"                                     │   │
│  │    render={({ field }) => (                         │   │
│  │      <FormItem>                                     │   │
│  │        <FormLabel>Title</FormLabel>                 │   │
│  │        <FormControl>                                │   │
│  │          <Input {...field} />                       │   │
│  │        </FormControl>                               │   │
│  │        <FormMessage />                              │   │
│  │      </FormItem>                                    │   │
│  │    )}                                               │   │
│  │  />                                                 │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Schema + Form Component

```typescript
// src/schemas/task-form.ts
import { z } from 'zod'

export const taskFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(2000, 'Description too long').optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'DONE']).default('PENDING'),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>
```

```tsx
// src/components/tasks/task-form.tsx
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCreateTask } from '@/hooks/use-tasks'
import { taskFormSchema, type TaskFormValues } from '@/schemas/task-form'

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

export function TaskForm() {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: { title: '', description: '', status: 'PENDING' },
  })

  const createTask = useCreateTask()

  async function onSubmit(values: TaskFormValues) {
    await createTask.mutateAsync(values)
    form.reset()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Buy groceries" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Milk, eggs, bread..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={createTask.isPending}>
          {createTask.isPending ? 'Creating...' : 'Create Task'}
        </Button>
      </form>
    </Form>
  )
}
```

### AI Prompt for Forms

```
Generate a React Hook Form + Zod form for this type:
[paste TypeScript interface or Zod schema]

Use shadcn/ui Form components (FormField, FormItem, FormLabel, FormControl, FormMessage).
Include:
- Form schema with validation rules
- TypeScript type inference from Zod
- useForm with zodResolver
- handleSubmit with loading state
- Reset form after successful submission
- Error display per field (FormMessage)
- Submit button with disabled state during pending
```

---

## 6.5 shadcn/ui + Tailwind Component Composition

### The Composition Pattern

shadcn/ui is **not an npm dependency** — it's copy-paste components you own and modify. This gives you complete control.

```
┌─────────────────────────────────────────────────────────────┐
│                    Component Composition                     │
│                                                              │
│  <Dialog>                         Modal with form inside     │
│    <DialogTrigger>Edit</DialogTrigger>                      │
│    <DialogContent>                                           │
│      <DialogHeader>                                          │
│        <DialogTitle>Edit Task</DialogTitle>                  │
│        <DialogDescription>Update task details</DialogDescription>│
│      </DialogHeader>                                         │
│      <TaskForm />                     ← Composed component   │
│    </DialogContent>                                          │
│  </Dialog>                                                   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           DataTable Pattern (TanStack Table)         │   │
│  │                                                      │   │
│  │  <DataTable<Task>                                    │   │
│  │    columns={[                                        │   │
│  │      columnHelper.accessor('title', {                │   │
│  │        header: 'Title',                              │   │
│  │        cell: info => <TaskCell {...info} />,         │   │
│  │      }),                                             │   │
│  │    ]}                                                │   │
│  │    data={tasks}                                      │   │
│  │  />                                                  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Adding shadcn/ui Components

```bash
# Initialize shadcn/ui
npx shadcn-ui@latest init

# Add components as needed
npx shadcn-ui@latest add button input textarea label badge
npx shadcn-ui@latest add table card dialog toast
npx shadcn-ui@latest add dropdown-menu avatar separator
npx shadcn-ui@latest add form select checkbox radio-group
```

### Tailwind Design Tokens

```ts
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
export default config
```

### AI Prompt for Component Composition

```
Build a task list page using shadcn/ui component composition pattern.

Requirements:
- <DataTable> with columns: Title, Status, Created At, Actions
- Actions: Edit (opens Dialog with TaskForm), Delete (confirmation toast)
- Status column: Badge with color coding (PENDING=yellow, IN_PROGRESS=blue, DONE=green)
- Empty state: <Card> with illustration and "Create your first task" CTA
- Loading state: Skeleton rows matching table layout
- Error state: Alert with retry button

Use these shadcn/ui components: Table, Card, Badge, Button, Dialog, Toast, Skeleton, Alert
Data fetching via TanStack Query (useTasks hook from 6.3)

Output: Complete page.tsx and all composed sub-components.
```

---

## 6.6 WCAG 2.1 AA Accessibility

### The Accessibility Checklist

| WCAG Criterion | What It Means | How to Implement |
|----------------|---------------|------------------|
| **1.1.1 Non-text Content** | Images have alt text | `alt="Task completed icon"` |
| **1.4.3 Contrast Minimum** | Text meets 4.5:1 ratio | Use `text-foreground` (not gray-400 on gray-100) |
| **2.1.1 Keyboard** | All actions available via keyboard | `onKeyDown`, `tabIndex`, native `<button>` |
| **2.4.3 Focus Order** | Tab order matches visual order | Semantic HTML, logical DOM order |
| **2.4.7 Focus Visible** | Clear focus indicator | `focus-visible:ring-2 focus-visible:ring-ring` |
| **3.3.2 Labels** | Every input has a label | `<FormLabel>` from shadcn/ui |
| **4.1.2 Name, Role, Value** | ARIA attributes for custom components | `role="dialog"`, `aria-labelledby` |

### Accessible Component Example

```tsx
// src/components/ui/data-table.tsx (accessible DataTable)
'use client'

interface DataTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  emptyMessage?: string
  loading?: boolean
}

export function DataTable<T>({
  columns,
  data,
  emptyMessage = 'No results.',
  loading = false,
}: DataTableProps<T>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  if (loading) {
    return <TableSkeleton columns={columns.length} />
  }

  if (!data.length) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center py-12"
      >
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div role="region" aria-label="Data table">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map(headerGroup => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map(header => (
                <TableHead
                  key={header.id}
                  scope="col"
                  aria-sort={
                    header.column.getIsSorted()
                      ? header.column.getIsSorted() === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map(row => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map(cell => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

### AI Prompt for Accessibility Audit

```
Act as a Senior Accessibility Engineer. Audit this component for WCAG 2.1 AA compliance:

[paste component code]

For each issue found:
1. Identify the WCAG criterion violated (e.g., 1.4.3 Contrast Minimum)
2. Explain the impact on users (e.g., visually impaired users can't read text)
3. Provide corrected code
4. Add automated a11y test with @axe-core/playwright

Also generate a jest-axe unit test for the component.
```

---

## 6.7 Core Web Vitals Performance

### The Three Metrics

```
Metric    │ Target     │ What It Measures
──────────┼────────────┼──────────────────────────────────
LCP       │ < 2.5s    │ Largest Contentful Paint (main content load)
FID       │ < 100ms   │ First Input Delay (interactivity readiness)
CLS       │ < 0.1     │ Cumulative Layout Shift (visual stability)

┌─────────────────────────────────────────────────────────────┐
│                    Performance Budget                        │
├─────────────────────────────────────────────────────────────┤
│  Bundle              │ < 200 KB (gzipped JS)                │
│  First Load JS       │ < 100 KB per page (route-based split)│
│  Images              │ WebP/AVIF, lazy loaded, sized        │
│  Fonts               │ `font-display: swap`, subset         │
│  API Calls           │ Parallel, cached (TanStack Query)    │
│  Animations          │ `transform` + `opacity` only (GPU)   │
│  Components          │ Server components by default         │
└─────────────────────────────────────────────────────────────┘
```

### Performance Patterns

```tsx
// ✅ Good: Server Component with streaming
// app/tasks/page.tsx
import { Suspense } from 'react'
import { TasksList } from './tasks-list'
import { TasksListSkeleton } from './tasks-list-skeleton'

export default function TasksPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Tasks</h1>
      <Suspense fallback={<TasksListSkeleton />}>
        <TasksList />
      </Suspense>
    </div>
  )
}

// ✅ Good: Next/Image with lazy loading
import Image from 'next/image'

<Image
  src="/illustrations/empty-tasks.webp"
  alt="No tasks yet — create your first task"
  width={320}
  height={240}
  priority={false}
  loading="lazy"
  sizes="(max-width: 768px) 100vw, 320px"
/>

// ❌ Bad: Client component for static content
'use client' // ← UNNECESSARY — adds JS bundle for no interactivity
export function StaticFooter() { ... }

// ✅ Good: Client boundary as late as possible
// app/tasks/page.tsx (Server Component)
export default function TasksPage() {
  return (
    <div>
      <TaskForm />       {/* Client Component — needs interactivity */}
      <TaskList />       {/* Client Component — needs TanStack Query */}
      <StaticFooter />   {/* Server Component — no 'use client' */}
    </div>
  )
}
```

### Measuring Performance

```bash
# Lighthouse CI
npx @lhci/cli autorun --collect.url=http://localhost:3000 --collect.numberOfRuns=3

# Web Vitals in Next.js (app/report.ts)
export function reportWebVitals(metric: NextWebVitalsMetric) {
  console.log(metric)
  // Send to analytics
}
```

### AI Prompt for Performance Optimization

```
Act as a Performance Engineer. Optimize this Next.js page for Core Web Vitals:

[paste page component]

Analyze and fix:
1. LCP optimization: Which element is the LCP candidate? Can it be preloaded? Server-rendered?
2. CLS elimination: Do images/cards have explicit width/height? Are fonts causing layout shift?
3. Bundle reduction: Can any 'use client' be moved to Server Component? Can you use dynamic import?
4. Image optimization: Are all images using next/image with proper sizes?

Output:
- Current estimated LCP/CLS scores
- Specific code changes for each issue
- before/after Lighthouse scores (from local run)
```

---

## 6.8 Playwright E2E Testing

### Test Structure

```
e2e/
├── auth.setup.ts           # Login once, reuse session
├── fixtures/
│   └── test-data.ts        # Factories for tasks, users
├── pages/
│   ├── login.page.ts       # Page Object Model
│   └── tasks.page.ts
└── specs/
    ├── auth.spec.ts        # Login, register, logout flows
    ├── tasks.spec.ts       # CRUD, filters, pagination
    └── a11y.spec.ts        # axe-core accessibility scan
```

### Page Object Model

```typescript
// e2e/pages/tasks.page.ts
import { Page, Locator } from '@playwright/test'

export class TasksPage {
  readonly page: Page
  readonly titleInput: Locator
  readonly createButton: Locator
  readonly taskTable: Locator

  constructor(page: Page) {
    this.page = page
    this.titleInput = page.getByLabel('Title')
    this.createButton = page.getByRole('button', { name: 'Create Task' })
    this.taskTable = page.getByRole('region', { name: 'Data table' })
  }

  async goto() {
    await this.page.goto('/tasks')
  }

  async createTask(title: string) {
    await this.titleInput.fill(title)
    await this.createButton.click()
  }

  async getTaskRow(title: string) {
    return this.page.getByRole('row').filter({ hasText: title })
  }
}
```

### E2E Test Example

```typescript
// e2e/specs/tasks.spec.ts
import { test, expect } from '@playwright/test'
import { TasksPage } from '../pages/tasks.page'

test.describe('Task CRUD', () => {
  test('creates a new task', async ({ page }) => {
    const tasksPage = new TasksPage(page)
    await tasksPage.goto()

    await tasksPage.createTask('Buy milk')

    // Verify task appears in table
    const row = await tasksPage.getTaskRow('Buy milk')
    await expect(row).toBeVisible()
    await expect(row).toContainText('PENDING')
  })

  test('shows validation error for empty title', async ({ page }) => {
    const tasksPage = new TasksPage(page)
    await tasksPage.goto()

    await tasksPage.createButton.click()

    // Wait for validation message
    await expect(page.getByText('Title is required')).toBeVisible()
  })

  test('accessibility scan passes on task page', async ({ page }, testInfo) => {
    const tasksPage = new TasksPage(page)
    await tasksPage.goto()

    // Run axe-core scan
    const results = await page.evaluate(async () => {
      const axe = await import('@axe-core/playwright')
      return axe.default.run()
    })

    expect(results.violations).toEqual([])
  })
})
```

### AI Prompt for Playwright Tests

```
Generate Playwright E2E tests for a Task Manager app with these pages:

Pages:
1. /login — email/password form
2. /tasks — task list with DataTable, filters, create form
3. /tasks/[id] — task detail page

Requirements:
- Page Object Model pattern (page objects in e2e/pages/)
- Auth setup: login once via API, store session in storageState
- Tests:
  - Login: valid credentials, invalid password, empty fields
  - Create task: valid, validation error, duplicate title
  - Edit task: update title, change status
  - Delete task: confirmation, cancel, success
  - Filters: filter by status, search by title
  - Empty state: no tasks message
  - Accessibility: axe-core scan on each page
- Use @playwright/test with TypeScript
- Configure webServer to start Next.js dev server
- Setup auth globally in playwright.config.ts

Output: Complete spec files, page objects, and config.
```

---

## 6.9 Putting It All Together

### Project Structure

```
frontend/
├── app/
│   ├── layout.tsx            # Root layout (providers, fonts, metadata)
│   ├── page.tsx              # Home / redirect
│   ├── loading.tsx           # Root loading skeleton
│   ├── error.tsx             # Root error boundary
│   ├── not-found.tsx         # 404 page
│   ├── globals.css           # Tailwind imports + CSS variables
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx        # Sidebar, header, user menu
│       ├── tasks/
│       │   ├── page.tsx
│       │   ├── loading.tsx
│       │   ├── error.tsx
│       │   └── [id]/page.tsx
│       └── settings/page.tsx
├── src/
│   ├── components/
│   │   ├── ui/               # shadcn/ui components
│   │   ├── tasks/
│   │   │   ├── task-form.tsx
│   │   │   ├── task-card.tsx
│   │   │   ├── task-list.tsx
│   │   │   └── task-actions.tsx
│   │   └── layout/
│   │       ├── sidebar.tsx
│   │       ├── header.tsx
│   │       └── user-menu.tsx
│   ├── hooks/
│   │   ├── use-tasks.ts
│   │   └── use-auth.ts
│   ├── schemas/
│   │   ├── task-form.ts
│   │   └── auth-form.ts
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── utils.ts
│   │   └── providers.tsx
│   └── types/
│       └── index.ts
├── e2e/
│   ├── pages/
│   ├── specs/
│   ├── auth.setup.ts
│   └── playwright.config.ts
├── tailwind.config.ts
├── next.config.js
├── tsconfig.json
└── package.json
```

### AI Agent Workflow Recap

```
Step 1:  Architect Agent
         └── Produces component tree, route map, design spec

Step 2:  Frontend Engineer Agent
         ├── Sets up Next.js 14 App Router project
         ├── Configures Tailwind + shadcn/ui
         ├── Implements Server Components by default
         ├── Adds TanStack Query hooks for all endpoints
         ├── Composes page-level components from primitives
         ├── Creates forms with React Hook Form + Zod
         └── Adds loading, error, empty states everywhere

Step 3:  Reviewer / QA Agent
         ├── Accessibility audit (axe-core, keyboard nav)
         ├── Performance audit (LCP, CLS, bundle size)
         └── Test coverage report (E2E + unit)

Step 4:  Frontend Engineer Agent (iteration)
         └── Fixes issues, optimizes for Core Web Vitals
```

---

## 6.10 Progressive Web Apps (PWA)

PWAs bridge the gap between web and native mobile apps — installable, offline-capable, with push notifications — all from a single codebase.

### Core PWA Requirements

A PWA needs three things:

1. **HTTPS** — required for service workers
2. **Web App Manifest** — JSON that controls how the app appears when installed
3. **Service Worker** — JavaScript that intercepts network requests and caches assets

### Web App Manifest

Add a `manifest.json` to your `public/` folder:

```json
{
  "name": "Your App Name",
  "short_name": "App",
  "description": "Full-stack app built with Next.js",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

Reference it in your root layout's `<head>`:

```tsx
<link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#000000" />
```

### Service Worker with next-pwa

Next.js makes service workers straightforward with `next-pwa`:

```tsx
// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
});

module.exports = withPWA({
  // your existing config
});
```

### Caching Strategies

| Strategy | Use Case | Behavior |
|----------|----------|----------|
| Network First | API responses, dynamic content | Try network first, fall back to cache |
| Cache First | Static assets, images | Serve from cache, update in background |
| Stale While Revalidate | User profile, non-critical data | Serve cached instantly, refresh in background |
| Network Only | Mutations, auth endpoints | Never cache |

### Offline UX

When the user has no connection:

- Show a persistent banner: "You're offline. Changes will sync when you reconnect."
- Queue mutations in IndexedDB and replay them when online
- Display cached content with a freshness indicator

Audit your PWA with **Lighthouse** → **Progressive Web App** category. Aim for all green checkboxes.

## 6.11 Internationalization (i18n)

For production apps that serve users across languages and regions, i18n is a requirement — not an afterthought.

### Architecture Approaches

| Approach | Best For | Setup |
|----------|----------|-------|
| Next.js built-in i18n | Simple multi-language sites | `next.config.js` + locale detection |
| next-intl | Full-featured i18n with TypeScript | Message files + middleware |
| react-i18next | Existing i18next users | Familiar API, large ecosystem |

### Recommended: next-intl

`next-intl` is the most ergonomic i18n library for Next.js App Router.

**1. Install:**
```bash
npm install next-intl
```

**2. Message files (`messages/en.json`):**
```json
{
  "nav": {
    "home": "Home",
    "tasks": "Tasks",
    "settings": "Settings"
  },
  "task": {
    "create": "Create Task",
    "edit": "Edit Task",
    "delete": "Delete Task",
    "confirmDelete": "Are you sure you want to delete this task?"
  },
  "errors": {
    "network": "Network error. Please check your connection.",
    "unauthorized": "You need to sign in to access this page."
  }
}
```

**3. Middleware for locale detection (`middleware.ts`):**
```tsx
import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['en', 'es', 'fr', 'de', 'ja', 'zh'],
  defaultLocale: 'en',
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
```

**4. Usage in components:**
```tsx
import { useTranslations } from 'next-intl';

export function TaskList() {
  const t = useTranslations('task');
  return <h1>{t('create')}</h1>;
}
```

### What to Translate

| Priority | Area | Why |
|----------|------|-----|
| P0 | Navigation, forms, buttons, errors | Core UX; users must navigate and act |
| P1 | Content, labels, help text | Understanding and trust |
| P2 | Marketing, landing pages | Conversion and reach |
| P3 | Email templates, notifications | Communication |

### Locale-Aware Formatting

Beyond translating strings, handle:

- **Dates** — `new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' })`
- **Numbers** — `new Intl.NumberFormat('de-DE')` (comma vs period)
- **Currencies** — `new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`
- **Plurals** — `new Intl.PluralRules('en').select(count)` → handles `one`/`other`/`many`

### Right-to-Left (RTL) Support

For Arabic, Hebrew, Persian, and Urdu:

```tsx
// Check locale direction
const dir = locale === 'ar' ? 'rtl' : 'ltr';
<html dir={dir} lang={locale}>
```

Tailwind handles RTL automatically with `rtl:` prefix:

```tsx
<div className="flex rtl:flex-row-reverse">
  <span className="ml-2 rtl:mr-2 rtl:ml-0">Text</span>
</div>
```

AI agents can generate locale-aware components if you specify supported locales and direction in your initial prompt. Add i18n support early — retrofitting it into a completed app is painful.

---

## 🎯 Chapter 7 Exercises

### Exercise 1: Build a Task List Page (45 min)

1. Generate the page and components with this prompt:
   > *"Act as a Senior Frontend Engineer. Build a task list page with Next.js 14 App Router, TanStack Query, shadcn/ui DataTable, and React Hook Form. Use the backend API from Chapter 5 at localhost:3001. Include: task table with status badges, inline status change dropdown, create task dialog, delete confirmation, pagination, empty state, loading skeleton, error state."*
2. Ensure the page passes WCAG 2.1 AA (check with axe DevTools browser extension)

### Exercise 2: Add Authentication UI (30 min)

1. Prompt: *"Add login and register pages to the task manager. Use React Hook Form + Zod. Display auth errors. Redirect to /tasks on success. Show user avatar and logout in header."*
2. Wire up the auth flow: login → store token → redirect → fetch tasks

### Exercise 3: Performance Audit (20 min)

1. Run Lighthouse on your app: `npx @lhci/cli autorun --collect.url=http://localhost:3000`
2. Note your LCP, CLS, and FID scores
3. Prompt: *"Audit this page for Core Web Vitals. Here's the Lighthouse report: [paste]. Identify the top 3 issues and provide fixes."*
4. Apply fixes, re-run Lighthouse, compare before/after scores

### Exercise 4: E2E Test Suite (30 min)

1. Prompt: *"Generate Playwright E2E tests for the task manager login and task creation flows. Use Page Object Model. Configure auth setup via API. Include accessibility scan with @axe-core/playwright."*
2. Run tests: `npx playwright test`
3. Fix any failing tests by adjusting selectors or waiting strategies

---

## 📚 Chapter 7 Prompt Library

### Prompt 6.1: Full Page Generator
```
Act as a Senior Frontend Engineer. Build a complete [PAGE_NAME] page for a Next.js 14 App Router application.

Backend API base: [URL]
Required endpoints: [list of endpoints with methods, paths, request/response types]

Requirements:
- TypeScript strict mode
- shadcn/ui components (import from @/components/ui/)
- TanStack Query for data fetching
- React Hook Form + Zod for any forms
- Server Component by default, 'use client' only where needed
- Loading state (skeleton matching layout)
- Empty state (illustration + message + CTA)
- Error state (alert + retry button)
- WCAG 2.1 AA (semantic HTML, labels, ARIA, keyboard nav)
- Responsive (mobile-first, breakpoints: sm/md/lg/xl)
- Dark mode support

Output:
1. app/[route]/page.tsx
2. src/components/[feature]/[Component].tsx (broken into manageable pieces)
3. src/hooks/use-[resource].ts (if new query needed)
4. src/schemas/[form].ts (if new form needed)
```

### Prompt 6.2: shadcn/ui Component Composer
```
I need a [COMPONENT_NAME] composed from shadcn/ui primitives.

Shadcn components to use: [list]
Props API:
[paste TypeScript interface or describe]

States to handle:
- Default
- Hover / Focus
- Active / Selected
- Disabled
- Error
- Loading (skeleton)
- Empty

Accessibility:
- Proper role and ARIA attributes
- Keyboard navigation (Tab, Enter, Escape, Arrow keys)
- Focus management (restore on close)
- Screen reader announcements for dynamic changes

Generate: Complete component file with TypeScript types, all states, and a11y attributes.
```

### Prompt 6.3: Accessibility Fixer
```
Act as a Senior Accessibility Engineer. Fix this component for WCAG 2.1 AA compliance:

[paste component code]

Violations found (from axe-core):
[paste violations JSON]

For each violation, provide:
1. The fixed code snippet
2. Explanation of the fix
3. A Playwright test that asserts the fix (using @axe-core/playwright)
4. A keyboard navigation test (Tab through the component, verify focus order)

Also generate a global a11y checklist (Cypress or Playwright) that runs on every page.
```

### Prompt 6.4: Core Web Vitals Optimizer
```
Optimize this Next.js app for Core Web Vitals:

[paste key files: layout.tsx, page.tsx, main component]

Current Lighthouse scores:
- LCP: [value]
- CLS: [value]
- FID/TBT: [value]

Target: LCP < 2.5s, CLS < 0.1, TBT < 200ms

Optimization strategies to consider:
- Server Components for static content
- Streaming with Suspense boundaries
- Proper image optimization (next/image, WebP, lazy loading)
- Font loading (font-display: swap, preload, subset)
- Route-level code splitting (dynamic imports)
- TanStack Query prefetching
- Bundle analysis and tree-shaking

Output:
1. Specific code changes (before/after for each file)
2. Migration strategy (order of changes, risk level)
3. Expected improvement per change (e.g., "LCP -0.5s")
4. Verification script (Lighthouse CI config)
```

### Prompt 6.5: Playwright E2E Suite Generator
```
Generate a complete Playwright E2E test suite for a [APP_NAME] application with these routes:

Routes:
- /login — email/password authentication
- /tasks — CRUD task list with filters
- /settings — user profile update

Backend API is available at [URL].

Requirements:
@playwright/test with TypeScript
Page Object Model (pages in e2e/pages/)
auth.setup.ts: API login, store storageState
Global a11y check on each page using @axe-core/playwright
Tests for each page:
  - Authentication: valid login, invalid password, expired token redirect, session persistence
  - CRUD: create, read, update, delete with verification
  - Filters: search, status filter, pagination
  - Edge cases: network failure toast, slow response loading state, empty results
  - Responsive: mobile viewport (390x844) tests for critical flows
playwright.config.ts with webServer (npm run dev), retries (2), CI config

Output: Complete file contents for all spec files, page objects, and config.
```

---

## ✅ Chapter 7 Completion Checklist

- [ ] Next.js 14 App Router project created with Server/Client Component split
- [ ] TanStack Query hooks wired to Chapter 5 backend API
- [ ] Forms implemented with React Hook Form + Zod validation
- [ ] UI built with shadcn/ui component composition + Tailwind
- [ ] WCAG 2.1 AA audit passes (axe-core violations = 0)
- [ ] Core Web Vitals meet budget (LCP < 2.5s, CLS < 0.1, FID < 100ms)
- [ ] Lighthouse score >= 90 for Performance, Accessibility, Best Practices
- [ ] Playwright E2E tests cover login, CRUD, and accessibility
- [ ] All E2E tests pass with Playwright
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] Saved Chapter 6 prompts to your prompt library

---

## 🔗 Next Chapter

**Chapter 8: Connecting Frontend to Backend** — Wire up end-to-end auth flows, handle token refresh transparently in the API client, implement optimistic updates with cache rollback, add real-time updates with Server-Sent Events, and deploy both frontend and backend with CI/CD.
