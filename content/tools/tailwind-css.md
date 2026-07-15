---
title: Tailwind CSS
category: Frontend
difficulty: Beginner
---

# Tailwind CSS

## What It Is

Tailwind CSS is a **utility-first CSS framework** that provides low-level utility classes instead of pre-built components. Instead of writing custom CSS, you compose styles directly in your HTML using classes like `flex`, `text-center`, `p-4`, and `bg-blue-500`. This approach eliminates context switching between HTML and CSS files and produces highly consistent designs.

## Why It's Used in the Textbook

Tailwind CSS is the styling solution for the textbook companion app, introduced in **Chapter 2** (project setup) and used throughout **Chapter 6** (frontend components). It pairs directly with **shadcn/ui**, which generates components styled with Tailwind classes. The textbook uses the `cn()` utility (a combination of `clsx` and `tailwind-merge`) to handle conditional class merging.

## Key Concepts

### 1. Utility Classes

Instead of writing custom CSS selectors, you apply individual utility classes directly to elements.

```html
<!-- Custom CSS approach -->
<div class="card">
  <h2 class="card-title">Hello</h2>
</div>

<!-- Tailwind approach -->
<div class="rounded-lg border bg-white p-6 shadow-sm">
  <h2 class="text-xl font-semibold text-gray-900">Hello</h2>
</div>
```

Common utility categories:

| Category    | Examples                                |
|-------------|-----------------------------------------|
| Layout      | `flex`, `grid`, `block`, `hidden`       |
| Spacing     | `p-4`, `m-2`, `gap-3`, `space-x-4`     |
| Typography  | `text-lg`, `font-bold`, `leading-tight` |
| Colors      | `bg-blue-500`, `text-white`, `border-red`|
| Sizing      | `w-full`, `h-64`, `max-w-3xl`           |
| Borders     | `rounded-lg`, `border-2`, `shadow-md`   |

### 2. Responsive Design

Tailwind uses **breakpoint prefixes** to apply styles at specific screen sizes.

| Prefix | Min-Width | Target          |
|--------|-----------|-----------------|
| `sm:`  | 640px     | Small devices   |
| `md:`  | 768px     | Medium devices  |
| `lg:`  | 1024px    | Large devices   |
| `xl:`  | 1280px    | Extra large     |
| `2xl:` | 1536px    | Double extra    |

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <!--
    - 1 column on mobile
    - 2 columns on md+
    - 3 columns on lg+
  -->
</div>
```

The textbook companion app uses responsive utilities extensively for the chapter layout:

```tsx
<div className="flex flex-col md:flex-row gap-8">
  <aside className="w-full md:w-64 shrink-0">
    {/* sidebar — full width on mobile, fixed width on desktop */}
  </aside>
  <main className="flex-1 max-w-3xl">
    {/* main content — fills remaining space */}
  </main>
</div>
```

### 3. Dark Mode

Tailwind supports dark mode via the `dark:` variant. With the `class` strategy, you toggle a `dark` class on a parent element (usually `<html>`).

```tsx
// Dark mode with class strategy
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
  <h1 className="text-2xl font-bold">Title</h1>
  <p className="text-gray-600 dark:text-gray-400">Description</p>
</div>
```

The textbook companion app implements theme toggling with a `ThemeToggle` component that reads/writes a `dark` class on `<html>` and persists the preference in `localStorage`.

### 4. Customization via `tailwind.config.js`

Tailwind is fully customizable through its configuration file.

```js
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          500: '#3b82f6',
          900: '#1e3a5f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
```

Custom values are then used as utility classes:

```html
<h1 class="text-brand-500 font-sans">Branded Title</h1>
<code class="font-mono text-sm">const x = 1</code>
```

### 5. JIT (Just-in-Time) Engine

Tailwind v3 ships with a **JIT engine** that generates styles on-demand as you write them. This means:

- **No unused CSS** — only the classes you use are included in the output
- **Arbitrary values** — use any value with bracket notation

```html
<!-- Arbitrary values — no config changes needed -->
<div class="w-[237px]">
<div class="bg-[#ff7849]">
<div class="grid-cols-[1fr_2fr]">
<div class="top-[calc(100vh-4rem)]">
```

The arbitrary value feature is useful in the textbook for one-off layouts without bloating the config file.

## Basic Usage Example

```tsx
// src/components/ChapterContent.tsx
"use client"
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface ChapterContentProps {
  content: string
}

export function ChapterContent({ content }: ChapterContentProps) {
  return (
    <article className="prose prose-gray dark:prose-invert max-w-none">
      <Markdown remarkPlugins={[remarkGfm]}>
        {content}
      </Markdown>
    </article>
  )
}
```

The `cn()` utility used throughout the companion app merges class names safely:

```typescript
// src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Usage — merges conflicting classes correctly
cn('px-4 py-2', 'px-6')  // => 'py-2 px-6'
```

## Related Tools

- **shadcn/ui** — Built entirely with Tailwind CSS. Components are styled using Tailwind classes and inherit your custom theme via `tailwind.config.js`.
- **Next.js** — Tailwind is pre-configured in the textbook's Next.js project via `postcss.config.js` and `tailwind.config.js`. The `@tailwind` directives are imported in `globals.css`.
- **TypeScript** — The `cn()` utility is fully typed; `ClassValue` is imported from `clsx` for type safety when merging classes.
- **clsx** & **tailwind-merge** — These two libraries power the `cn()` pattern used to conditionally apply and merge Tailwind classes without conflicts.
