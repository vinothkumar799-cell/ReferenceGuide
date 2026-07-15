---
title: shadcn/ui
category: Frontend
difficulty: Intermediate
---

# shadcn/ui

## What It Is

shadcn/ui is a **collection of re-usable React components** built on top of **Radix UI** primitives and styled with **Tailwind CSS**. Unlike traditional component libraries that ship as a package dependency, shadcn/ui operates on a **copy-paste model**: you run a CLI command, and the component source code is copied directly into your project. This gives you full ownership and control over every component.

## Why It's Used in the Textbook

The textbook companion app uses shadcn/ui for all of its UI components — buttons, inputs, dialogs, dropdowns, and navigation elements. It is introduced in **Chapter 2** (project setup and theming) and used extensively in **Chapter 6** (frontend components). shadcn/ui was chosen because it aligns with the textbook's philosophy of transparency: every piece of UI is editable and understandable, with no black-box dependencies.

## Key Concepts

### 1. Component Composition

shadcn/ui components are **composed from smaller Radix primitives** into a single file. You get the full source code, so you can read, modify, or extend any component.

```
# Example: a Button component after installation
components/ui/button.tsx
```

```tsx
// components/ui/button.tsx
import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
```

### 2. Radix UI Primitives

Every interactive shadcn/ui component delegates its behaviour to a **Radix UI primitive**. Radix provides unstyled, accessible React components for common patterns.

| shadcn/ui Component | Radix Primitive        |
|---------------------|------------------------|
| `Dialog`            | `@radix-ui/react-dialog` |
| `DropdownMenu`      | `@radix-ui/react-dropdown-menu` |
| `Popover`           | `@radix-ui/react-popover` |
| `Tabs`              | `@radix-ui/react-tabs` |
| `Accordion`         | `@radix-ui/react-accordion` |
| `Select`            | `@radix-ui/react-select` |

```tsx
// Example: Dialog uses Radix's Dialog primitive
'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger

const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg',
        className
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
))
```

### 3. Tailwind Integration

shadcn/ui components use **CSS variables** defined in `globals.css` for theming. These variables are referenced by Tailwind classes. This means changing the colour palette in one place updates every component.

```css
/* globals.css */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --border: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}
```

Tailwind config maps these CSS variables to semantic colour names:

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        border: 'hsl(var(--border))',
        ring: 'hsl(var(--ring))',
      },
    },
  },
}
```

### 4. Theming

Because shadcn/ui lives in your source code, theming is straightforward. To change the colour scheme:

1. Update the CSS variables in `globals.css`
2. Update `tailwind.config.js` if needed
3. All components reflect the change instantly

The textbook companion app uses this for light/dark mode. Toggling the `dark` class on `<html>` switches the CSS variable set.

### 5. Accessibility

Every shadcn/ui component inherits Radix UI's focus on accessibility:

- **Keyboard navigation** — all interactive elements are keyboard-reachable
- **Focus management** — modals trap focus, menus handle arrow keys
- **Screen reader support** — ARIA attributes like `aria-expanded`, `aria-checked`, `role` are baked in
- **Focus-visible ring** — a visible focus indicator is styled via Tailwind's `focus-visible:ring-2`

## Basic Usage Example

After initialising shadcn/ui with `npx shadcn@latest init`, components are installed on demand:

```bash
npx shadcn@latest add button
npx shadcn@latest add dropdown-menu
npx shadcn@latest add dialog
```

They are then imported directly from `@/components/ui/`:

```tsx
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function ThemeToggle() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Sun className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          Dark
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

## Related Tools

- **Tailwind CSS** — shadcn/ui's styling layer. Every component is styled with Tailwind utility classes and references CSS variables via Tailwind config.
- **Radix UI** — The unstyled, accessible primitive layer beneath every interactive shadcn/ui component.
- **Next.js** — shadcn/ui is designed for Next.js App Router. Components use `"use client"` where interactivity is needed and integrate seamlessly with layouts and pages.
- **class-variance-authority (cva)** — Used to define component variants (size, colour, style) with type safety.
- **clsx** & **tailwind-merge** — The `cn()` utility that shadcn/ui uses consistently for conditional class merging.
