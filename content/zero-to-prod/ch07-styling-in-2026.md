---
title: Styling in 2026
subtitle: Tailwind CSS, Utility-First Workflow, and Responsive Design
description: Move beyond vanilla CSS. Learn the utility-first approach with Tailwind CSS, build responsive layouts for mobile, tablet, and desktop, and implement dark mode with a class-based strategy.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 5-6 completed
  - React project scaffolded
learningObjectives:
  - Style components using Tailwind utility classes
  - Build mobile-first responsive layouts
  - Implement dark mode with the class strategy
  - Create consistent design systems with Tailwind config
keyConcepts:
  - Utility-First CSS
  - Tailwind CSS
  - Mobile-First Responsive Design
  - Dark Mode Implementation
  - Design System Consistency
---

# Chapter 7: Styling in 2026

## 7.1 The Paint Shop Analogy

Imagine you're painting a room. The old way (vanilla CSS) is like mixing each color from scratch — you buy red paint, blue paint, yellow paint, and mix them to get exactly the shade you want. It's powerful but slow, and every room ends up slightly different.

The **utility-first** approach (Tailwind CSS) is like having a massive rack of pre-mixed paint cans. Need a specific shade of blue? Grab can `blue-500`. Need padding on the left? Grab `pl-4`. You're not mixing — you're selecting from a curated palette.

This approach is:
- **Faster** — no switching between HTML and CSS files
- **Consistent** — you can only use colors/sizes from the palette
- **Smaller** — unused styles are removed in production

## 7.2 What is Tailwind CSS?

Tailwind CSS is a "utility-first" CSS framework. Instead of writing custom CSS, you apply pre-built classes directly in your HTML/JSX.

**Without Tailwind (traditional CSS):**

```css
.card {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.card-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
}
```

```html
<div class="card">
  <h2 class="card-title">Hello</h2>
</div>
```

**With Tailwind:**

```html
<div class="bg-white rounded-lg p-6 shadow-md">
  <h2 class="text-xl font-bold text-gray-900">Hello</h2>
</div>
```

No separate CSS file. No naming things. The styles are right where you use them.

## 7.3 Installing Tailwind in a React Project

```bash
npm install -D tailwindcss @tailwindcss/vite
```

Add the plugin to `vite.config.js`:

```javascript
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

Replace your `src/index.css` with:

```css
@import "tailwindcss";
```

That's it. You can now use Tailwind classes anywhere in your JSX.

## 7.4 The Core Classes

Tailwind uses a consistent naming pattern: `{property}-{value}`.

**Layout:**

| Class | CSS Equivalent |
|-------|---------------|
| `flex` | `display: flex` |
| `grid` | `display: grid` |
| `hidden` | `display: none` |
| `block` | `display: block` |

**Spacing:**

| Class | CSS Equivalent |
|-------|---------------|
| `p-4` | `padding: 1rem` (16px) |
| `px-6` | `padding-left/right: 1.5rem` |
| `py-2` | `padding-top/bottom: 0.5rem` |
| `m-4` | `margin: 1rem` |
| `mx-auto` | `margin-left/right: auto` (centers) |
| `gap-4` | `gap: 1rem` |

The scale goes from 0 to 96: `p-0` (0), `p-1` (4px), `p-2` (8px), `p-4` (16px), `p-8` (32px), `p-16` (64px).

**Typography:**

| Class | CSS Equivalent |
|-------|---------------|
| `text-sm` | `font-size: 0.875rem` |
| `text-lg` | `font-size: 1.125rem` |
| `text-xl` | `font-size: 1.25rem` |
| `text-3xl` | `font-size: 1.875rem` |
| `font-bold` | `font-weight: 700` |
| `font-medium` | `font-weight: 500` |
| `text-center` | `text-align: center` |

**Colors:**

| Class | CSS Equivalent |
|-------|---------------|
| `text-blue-600` | `color: #2563eb` |
| `bg-gray-100` | `background-color: #f3f4f6` |
| `border-green-500` | `border-color: #22c55e` |

Colors have shades from 50 (lightest) to 950 (darkest): `gray-50`, `gray-100`, ..., `gray-900`, `gray-950`.

**Borders and Effects:**

| Class | CSS Equivalent |
|-------|---------------|
| `rounded` | `border-radius: 0.25rem` |
| `rounded-lg` | `border-radius: 0.5rem` |
| `rounded-full` | `border-radius: 9999px` (pill) |
| `border` | `border-width: 1px` |
| `shadow` | `box-shadow: small` |
| `shadow-md` | `box-shadow: medium` |
| `shadow-lg` | `box-shadow: large` |

## 7.5 Responsive Design

Tailwind uses **breakpoint prefixes** to apply styles at different screen sizes:

| Prefix | Min Width | Targeted Device |
|--------|-----------|-----------------|
| `sm:` | 640px | Large phone |
| `md:` | 768px | Tablet |
| `lg:` | 1024px | Small laptop |
| `xl:` | 1280px | Desktop |
| `2xl:` | 1536px | Large desktop |

**Mobile-first** means you write the mobile styles first, then override for larger screens:

```html
<!-- 1 column on mobile, 2 on tablet, 3 on desktop -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <div class="card">Item 1</div>
  <div class="card">Item 2</div>
  <div class="card">Item 3</div>
</div>
```

**Common responsive patterns:**

```html
<!-- Text: small on mobile, larger on desktop -->
<h1 class="text-2xl md:text-4xl lg:text-5xl font-bold">Title</h1>

<!-- Padding: less on mobile, more on desktop -->
<section class="p-4 md:p-8 lg:p-12">
  Content
</section>

<!-- Navigation: horizontal on desktop, stacked on mobile -->
<nav class="flex flex-col md:flex-row gap-4">
  <a href="/">Home</a>
  <a href="/about">About</a>
</nav>
```

## 7.6 Dark Mode

To enable dark mode in Tailwind, you add `darkMode: 'class'` to your config (or use the new Vite plugin approach). Then toggle the `dark` class on the `<html>` element.

**In your HTML:**

```html
<html class="dark">
```

**In your components:**

```html
<div class="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
  <h1 class="text-gray-900 dark:text-white">Title</h1>
  <p class="text-gray-600 dark:text-gray-400">Description</p>
</div>
```

**The `dark:` prefix** applies styles when the parent has the `dark` class.

**A theme toggle button in React:**

```jsx
import { useState, useEffect } from 'react';

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark' ||
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  const toggle = () => {
    const newDark = !dark;
    setDark(newDark);
    document.documentElement.classList.toggle('dark', newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
  };

  return (
    <button onClick={toggle}>
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}
```

## 7.7 Organizing Styles in a Real Project

For complex components, extract the class list into a variable:

```jsx
const buttonClasses = "inline-flex items-center px-4 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50";

function Button({ children, disabled }) {
  return (
    <button className={buttonClasses} disabled={disabled}>
      {children}
    </button>
  );
}
```

Use `clsx` or `twMerge` (like the `cn()` helper in this project) to conditionally apply classes:

```jsx
import { cn } from '@/lib/utils';

function Button({ variant = 'primary', children }) {
  return (
    <button className={cn(
      "inline-flex items-center px-4 py-2 rounded-lg font-semibold transition-colors",
      variant === 'primary' && "bg-blue-600 text-white hover:bg-blue-700",
      variant === 'secondary' && "bg-gray-200 text-gray-900 hover:bg-gray-300",
    )}>
      {children}
    </button>
  );
}
```

---

## Key Takeaways

- Utility-first CSS applies pre-built classes directly in HTML — no separate CSS files needed.
- Tailwind's naming convention is `{property}-{value}` (e.g., `text-xl`, `bg-blue-600`).
- Responsive design uses breakpoint prefixes: `md:`, `lg:`, `xl:` on top of mobile-first base styles.
- Dark mode uses the `dark:` prefix with a `class` strategy toggled on the `<html>` element.
- Extract repeated class combinations into reusable components or the `cn()` helper.

## Common Pitfalls

- ❌ Writing custom CSS when a Tailwind utility already exists — check the docs first.
- ❌ Forgetting `mobile-first` — write base styles for mobile, then override with `sm:`, `md:`, etc.
- ❌ Using arbitrary values like `p-[17px]` instead of the design system scale — use the palette.
- ❌ Forgetting `dark:` variants — your app will look broken in dark mode.
- ❌ Putting too many classes in a single line — use multi-line formatting or extract to variables.
