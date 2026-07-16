---
title: Accessibility Deep-Dive
subtitle: WCAG 2.2 AA, ARIA, keyboard nav, screen reader testing
description: "The web is for everyone. Go beyond alt text to WCAG 2.2 AA compliance - semantic HTML, ARIA patterns, keyboard navigation, focus management, screen reader testing, and automated aXe audits in CI."
estimatedTime: "3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 7 completed
  - Frontend development basics
learningObjectives:
  - Apply WCAG 2.2 AA success criteria to components and layouts
  - Structure pages with semantic HTML and ARIA landmarks
  - Implement full keyboard navigation with visible focus indicators
  - Manage focus for modals, drawers, and single-page transitions
  - Test with screen readers and automated aXe DevTools
  - Automate accessibility checks in CI with axe-core
keyConcepts:
  - WCAG 2.2 AA (POUR Principles)
  - Semantic HTML Landmarks
  - ARIA Attributes & Roles
  - Keyboard Navigation & Focus Traps
  - Focus Management
  - Screen Reader Testing
  - Color Contrast Ratios
  - Automated aXe Audits
---

## The POUR Principles

WCAG (Web Content Accessibility Guidelines) 2.2 AA is organized around four principles: content must be **Perceivable**, **Operable**, **Understandable**, and **Robust**.

| Principle | Covers | Key Success Criteria |
|-----------|--------|---------------------|
| **P**erceivable | Users must be able to perceive content | Non-text content, captions, adaptable content, distinguishable |
| **O**perable | Users must be able to operate the interface | Keyboard, enough time, seizures, navigable, input modalities |
| **U**nderstandable | Users must be able to understand content | Readable, predictable, input assistance |
| **R**obust | Content must work with current/future tools | Compatible with assistive technologies |

## Semantic HTML — The Foundation

The most impactful accessibility fix costs nothing: use the right HTML element.

### Landmarks

```html
<header role="banner">
  <nav role="navigation" aria-label="Main">
    <a href="/">Home</a>
    <a href="/about">About</a>
  </nav>
</header>

<main role="main">
  <article>
    <h1>Page Title</h1>
    <section aria-labelledby="section1-heading">
      <h2 id="section1-heading">Section 1</h2>
      <p>Content here.</p>
    </section>
  </article>
</main>

<aside role="complementary" aria-label="Related articles">
  <!-- sidebar content -->
</aside>

<footer role="contentinfo">
  <p>&copy; 2026</p>
</footer>
```

### Native HTML Wins

```tsx
// ❌ Don't do this
<div className="button" onClick={handleClick}>Submit</div>

// ✅ Do this
<button onClick={handleClick}>Submit</button>

// ❌ Don't do this
<div className="heading" onClick={navigate}>Go to page</div>

// ✅ Do this
<a href="/page">Go to page</a>
```

Each native HTML element brings built-in keyboard interaction, screen reader announcements, and focus management.

## ARIA — When HTML Isn't Enough

ARIA (Accessible Rich Internet Applications) attributes supplement HTML when native elements aren't sufficient. The first rule of ARIA: **don't use ARIA if you can use a native HTML element**.

### Common ARIA Patterns

```tsx
// Tabs
<div role="tablist" aria-label="Document tabs">
  <button role="tab" aria-selected="true" aria-controls="panel-1" id="tab-1">
    Overview
  </button>
  <button role="tab" aria-selected="false" aria-controls="panel-2" id="tab-2">
    Details
  </button>
</div>
<div role="tabpanel" id="panel-1" aria-labelledby="tab-1">
  Overview content
</div>
<div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden>
  Details content
</div>

// Alert
<div role="alert" aria-live="assertive">
  Your session will expire in 5 minutes.
</div>

// Progress indicator
<div role="progressbar" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100">
  60% complete
</div>
```

### Live Regions

Live regions announce dynamic content to screen readers without requiring focus.

| Attribute | Behavior | Use Case |
|-----------|----------|----------|
| `aria-live="polite"` | Announces when idle | Chat messages, notifications |
| `aria-live="assertive"` | Announces immediately | Errors, critical alerts |
| `role="status"` | Polite region for status | Save indicator |
| `role="alert"` | Assertive region for alerts | Form validation errors |
| `aria-atomic="true"` | Announce entire region | Timer, counter |

## Keyboard Navigation

Every interactive element must be reachable and operable via keyboard alone.

### Tab Order

```tsx
// ❌ Don't use positive tabindex values
<button tabIndex={5}>First</button>
<button tabIndex={1}>Second</button>

// ✅ Use tabIndex -1, 0, or leave it off
<button>First</button>
<button>Second</button>
<button tabIndex={-1}>Programmatically focusable only</button>
```

- `tabIndex="0"` — element is focusable via Tab key (default for interactive elements)
- `tabIndex="-1"` — element is programmatically focusable but not in tab order
- Never use positive tabIndex values

### Focus Indicators

```css
/* Custom focus ring — never use outline: none without a replacement */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 4px;
}

/* Remove default outline only when :focus-visible is supported */
:focus:not(:focus-visible) {
  outline: none;
}
```

### Keyboard Handler Patterns

```tsx
function TabList({ tabs }: { tabs: Tab[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
        setActiveIndex((i) => (i + 1) % tabs.length);
        break;
      case 'ArrowLeft':
        setActiveIndex((i) => (i - 1 + tabs.length) % tabs.length);
        break;
      case 'Home':
        setActiveIndex(0);
        break;
      case 'End':
        setActiveIndex(tabs.length - 1);
        break;
    }
  };

  return (
    <div role="tablist" onKeyDown={handleKeyDown}>
      {tabs.map((tab, i) => (
        <button
          key={i}
          role="tab"
          tabIndex={i === activeIndex ? 0 : -1}
          aria-selected={i === activeIndex}
          onClick={() => setActiveIndex(i)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
```

## Focus Management

Single-page apps break the browser's natural focus management. You must manually move focus when content changes.

### Modal Focus Trap

```tsx
'use client';

import { useEffect, useRef } from 'react';

export function Modal({ isOpen, onClose, children }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocus.current = document.activeElement as HTMLElement;
      // Focus the first focusable element in the modal
      const firstFocusable = modalRef.current?.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) as HTMLElement;
      firstFocusable?.focus();
    } else {
      // Restore focus to the trigger element
      previousFocus.current?.focus();
    }
  }, [isOpen]);

  // Trap focus within modal
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'Tab') {
      const focusableElements = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusableElements || focusableElements.length === 0) return;

      const first = focusableElements[0] as HTMLElement;
      const last = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      ref={modalRef}
      onKeyDown={handleKeyDown}
    >
      <h2 id="modal-title">Modal Title</h2>
      {children}
    </div>
  );
}
```

## Color Contrast

Text and interactive elements must have sufficient contrast against their background.

### Minimum Ratios (WCAG 2.2 AA)

| Element | Minimum Contrast Ratio |
|---------|----------------------|
| Normal text (< 18px) | 4.5:1 |
| Large text (≥ 18px bold or ≥ 24px) | 3:1 |
| UI components and icons | 3:1 |
| Text input borders | 3:1 |

### Using AI to Audit Colors

```typescript
function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function relativeLuminance(r: number, g: number, b: number) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(hex1: string, hex2: string) {
  const c1 = hexToRgb(hex1)!;
  const c2 = hexToRgb(hex2)!;
  const l1 = relativeLuminance(c1.r, c1.g, c1.b);
  const l2 = relativeLuminance(c2.r, c2.g, c2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

console.log(contrastRatio('#ffffff', '#1a1a1a')); // ~18:1 (excellent)
console.log(contrastRatio('#ffffff', '#cccccc')); // ~1.6:1 (fails)
```

## Automated aXe Audits

### In CI with Playwright

```typescript
// tests/accessibility.spec.ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('homepage should not have any a11y violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('chapter page should not have critical violations', async ({ page }) => {
  await page.goto('/chapters/what-is-software');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2aa', 'wcag22aa'])
    .analyze();
  // Allow warnings, but no errors
  const criticalViolations = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  expect(criticalViolations).toEqual([]);
});
```

### GitHub Action

```yaml
name: Accessibility
on: [pull_request]
jobs:
  a11y:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run build
      - name: Run aXe tests
        run: npx playwright test tests/accessibility.spec.ts
```

## Practical Checklist for Every Component

Before marking a component as done, check:

- [ ] Semantic HTML element used (not `<div>` for everything)
- [ ] Keyboard accessible (Tab, Enter, Escape, Arrow keys)
- [ ] Visible focus indicator
- [ ] Label associated with each input
- [ ] Color contrast ≥ 4.5:1 for text
- [ ] Error messages linked to inputs via `aria-describedby`
- [ ] Images have meaningful alt text (or `alt=""` for decorative)
- [ ] Dynamic content announced via live regions
- [ ] No `aria-` attributes that duplicate native semantics
- [ ] Tested with screen reader (VoiceOver or NVDA)

## Verification

```bash
# Run aXe tests
npx playwright test tests/accessibility.spec.ts

# Manual screen reader test
# macOS: Cmd+F5 to enable VoiceOver, navigate with Tab+arrows
# Windows: Ctrl+Win+Enter to enable Narrator

# Color contrast checker
node scripts/check-contrast.mjs

# Accessibility tree inspection
# Chrome DevTools → Elements → Accessibility tab
```
