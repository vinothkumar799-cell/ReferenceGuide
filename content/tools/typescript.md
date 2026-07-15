---
title: TypeScript
category: Frontend
difficulty: Beginner
---

# TypeScript

## What It Is

TypeScript is a **typed superset of JavaScript** developed by Microsoft. It compiles to plain JavaScript and adds static type checking, interfaces, generics, and modern ES features. TypeScript catches type-related errors at compile time rather than runtime, making large codebases more maintainable and self-documenting.

## Why It's Used in the Textbook

TypeScript is the primary language for the textbook companion app. It appears in **Chapter 2** (project setup), **Chapter 4** (data modeling), **Chapter 5** (API integration), and **Chapter 6** (frontend components). Every module — from the `CHAPTERS` array to React components and API route handlers — is written in TypeScript with strict mode enabled.

## Key Concepts

### 1. Types and Interfaces

Types and interfaces define the shape of data. **Interfaces** are extendable; **type aliases** are more flexible and support unions, intersections, and primitives.

```typescript
// Interface — can be extended
interface Chapter {
  slug: string
  title: string
  description: string
}

// Type alias — can use unions
type Status = 'draft' | 'published' | 'archived'

interface Book {
  chapters: Chapter[]
  status: Status
}
```

In the textbook companion, every data structure is typed:

```typescript
// src/lib/chapters.ts
export interface Chapter {
  slug: string
  title: string
  description: string
}

export const CHAPTERS: Chapter[] = [
  {
    slug: 'introduction-to-ai',
    title: 'Introduction to AI Agents',
    description: 'Foundational concepts of AI and agent-based systems.',
  },
  // ...
]
```

### 2. Generics

Generics create reusable components that work with any type while preserving type safety.

```typescript
// A generic identity function
function identity<T>(value: T): T {
  return value
}

const num = identity(42)      // type: number
const str = identity('hello') // type: string
```

In the textbook's search implementation, generics are used for type-safe data access:

```typescript
// A generic fetcher for TanStack Query
async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Fetch failed')
  return res.json()
}

// Usage — type is inferred
const { data } = useQuery<Chapter[]>({
  queryKey: ['chapters'],
  queryFn: () => fetcher<Chapter[]>('/api/chapters'),
})
```

### 3. Strict Mode

TypeScript's strict mode enables a set of rigorous type checking flags that catch more errors. It is enabled by setting `strict: true` in `tsconfig.json`.

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

What `strict: true` enables:

| Flag                     | What It Checks                                 |
|--------------------------|-------------------------------------------------|
| `noImplicitAny`          | Errors on variables without an explicit type    |
| `strictNullChecks`       | Makes `null` and `undefined` distinct types     |
| `strictFunctionTypes`    | Enforces contravariance on function parameters  |
| `strictBindCallApply`    | Checks `bind`, `call`, `apply` correctly        |
| `strictPropertyInitialization`| Ensures class properties are initialised   |
| `noImplicitThis`         | Errors on `this` expressions with implicit `any`|
| `alwaysStrict`           | Parses in strict mode, emits `"use strict"`     |

Without strict null checks:

```typescript
const chapter = CHAPTERS.find(c => c.slug === 'nextjs')
console.log(chapter.title) // Runtime error if chapter is undefined
```

With strict null checks:

```typescript
const chapter = CHAPTERS.find(c => c.slug === 'nextjs')
// chapter is type: Chapter | undefined
console.log(chapter?.title) // Safe — uses optional chaining
```

### 4. Type Inference

TypeScript can infer types automatically from values. You don't always need to write explicit type annotations.

```typescript
// Inferred types
let count = 0        // type: number
const name = 'Next'  // type: 'Next' (literal)
const items = [1, 2, 3]  // type: number[]

// Return type is inferred
function add(a: number, b: number) {
  return a + b  // inferred return type: number
}
```

The textbook project uses inference heavily — for example, `useState` hooks infer their type from the initial value:

```typescript
// Explicit — unnecessary with inference
const [count, setCount] = useState<number>(0)

// Inferred — cleaner
const [count, setCount] = useState(0)
```

### 5. Utility Types

TypeScript provides built-in utility types for common type transformations.

| Utility Type       | Description                                  |
|--------------------|----------------------------------------------|
| `Partial<T>`       | Makes all properties optional                |
| `Required<T>`      | Makes all properties required                |
| `Pick<T, K>`       | Selects specific properties                  |
| `Omit<T, K>`       | Removes specific properties                  |
| `Record<K, V>`     | Creates an object type with key-value pairs  |
| `ReturnType<T>`    | Extracts the return type of a function       |
| `Awaited<T>`       | Unwraps a Promise type                       |

```typescript
interface Chapter {
  slug: string
  title: string
  description: string
  content?: string
}

// Partial — all fields optional
type PartialChapter = Partial<Chapter>

// Pick — select only slug and title
type ChapterSummary = Pick<Chapter, 'slug' | 'title'>

// Record — typed dictionary
type RouteMap = Record<string, Chapter>

// Omit — remove content
type ChapterMeta = Omit<Chapter, 'content'>
```

## Basic Usage Example

The textbook project defines typed chapter data, renders it in components, and uses utility types for flexibility.

```typescript
// src/lib/chapters.ts
export interface Chapter {
  slug: string
  title: string
  description: string
}

export const CHAPTERS: Chapter[] = [
  {
    slug: 'what-is-software',
    title: 'What Is Software?',
    description: 'Understanding software in the AI age.',
  },
  {
    slug: 'frontend-development',
    title: 'Frontend Development with AI',
    description: 'Building modern UIs with AI assistance.',
  },
]
```

```tsx
// src/components/ChapterCard.tsx
"use client"
import Link from 'next/link'

interface ChapterCardProps {
  chapter: Chapter
  isActive?: boolean
}

export function ChapterCard({ chapter, isActive = false }: ChapterCardProps) {
  return (
    <Link
      href={`/chapters/${chapter.slug}`}
      className={isActive ? 'font-bold' : ''}
    >
      <h2>{chapter.title}</h2>
      <p>{chapter.description}</p>
    </Link>
  )
}
```

## Related Tools

- **Next.js** — Next.js ships with built-in TypeScript support. The `next.config.js` and `tsconfig.json` are pre-configured for a strict TypeScript setup.
- **TanStack Query** — Strongly typed with generics. Queries and mutations infer types from the fetcher function.
- **Tailwind CSS** — The `cn()` utility (using `clsx` + `twMerge`) is fully typed; class names are validated at build time.
- **shadcn/ui** — Components are typed with `interface` exports for props, and `cva` (class-variance-authority) provides typed variant props.
