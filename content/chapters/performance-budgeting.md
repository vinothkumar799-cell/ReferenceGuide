---
title: Performance Budgeting
subtitle: Core Web Vitals, bundle analysis, lazy loading, Lighthouse CI
description: Performance is a feature. Set measurable budgets, analyze bundles, optimize images and fonts, implement code splitting with dynamic imports, and enforce budgets in CI with Lighthouse CI.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-7 completed
  - Chapter 12 (Scaling & Performance)
learningObjectives:
  - Set measurable performance budgets for LCP, TBT, and CLS
  - Analyze JavaScript bundles with bundle analyzer
  - Implement code splitting with dynamic imports
  - Optimize images with next/image and responsive srcset
  - Optimize web fonts with font-display swap and subsetting
  - Set up Lighthouse CI to enforce budgets in CI/CD
keyConcepts:
  - Core Web Vitals (LCP, INP, CLS)
  - Performance Budgets
  - Bundle Analysis
  - Code Splitting & Dynamic Imports
  - Image Optimization
  - Font Optimization
  - Lighthouse CI
  - RAIL Model
---

## Core Web Vitals — The Metrics That Matter

Google's Core Web Vitals are the three metrics that impact user experience and search ranking:

| Metric | Full Name | Target | What It Measures |
|--------|-----------|--------|------------------|
| **LCP** | Largest Contentful Paint | ≤ 2.5s | Perceived load speed |
| **INP** | Interaction to Next Paint | ≤ 200ms | Responsiveness to user input |
| **CLS** | Cumulative Layout Shift | ≤ 0.1 | Visual stability during load |

### Measuring in Development

```bash
# Next.js built-in metrics
npm run dev

# Lighthouse in Chrome DevTools
# Open DevTools → Lighthouse → Generate report

# Web Vitals library
npm install web-vitals
```

```typescript
// lib/web-vitals.ts
import { onLCP, onINP, onCLS } from 'web-vitals';

export function reportWebVitals() {
  onLCP((metric) => {
    console.log('LCP:', metric.value);
    // Send to analytics
    fetch('/api/analytics', {
      method: 'POST',
      body: JSON.stringify({ name: 'LCP', value: metric.value }),
    });
  });

  onINP((metric) => {
    console.log('INP:', metric.value);
  });

  onCLS((metric) => {
    console.log('CLS:', metric.value);
  });
}
```

## Setting Performance Budgets

A performance budget is a set of thresholds your app must not exceed. Without budgets, performance degrades with every feature added.

### Example Budget Table

| Asset | Budget | Why |
|-------|--------|-----|
| Total JavaScript | ≤ 300 KB (gzipped) | 300 KB = ~1s parse time on mid-range phones |
| First load CSS | ≤ 50 KB | Above this, render is delayed |
| Images per page | ≤ 1 MB | Above this, LCP suffers |
| LCP | ≤ 2.5s | Google ranking threshold |
| TBT (Total Blocking Time) | ≤ 200ms | Interactivity threshold |
| CLS | ≤ 0.1 | Visual stability threshold |
| Time to Interactive | ≤ 3.5s | User patience threshold |

### Budget File

```json
// budgets.json
{
  "resourceSizes": [
    { "resourceType": "script", "budget": 300 },
    { "resourceType": "stylesheet", "budget": 50 },
    { "resourceType": "image", "budget": 1000 }
  ],
  "timings": [
    { "metric": "largest-contentful-paint", "budget": 2500 },
    { "metric": "total-blocking-time", "budget": 200 },
    { "metric": "cumulative-layout-shift", "budget": 0.1 }
  ]
}
```

## Bundle Analysis

Before you can optimize, you must measure what's in your bundles.

### Next.js Bundle Analyzer

```bash
npm install @next/bundle-analyzer
```

```javascript
// next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // your existing config
});
```

```bash
ANALYZE=true npm run build
```

This opens an interactive treemap showing:
- Which packages are the largest
- What's duplicated across chunks
- Whether entire libraries are being imported when only a function is needed

### Common Bundle Culprits

| Library | Size (gzipped) | Suggestion |
|---------|----------------|------------|
| Moment.js | ~70 KB | Replace with date-fns (~5 KB) or Intl API |
| Lodash | ~25 KB | Import individual functions: `import debounce from 'lodash/debounce'` |
| Three.js | ~150 KB | Dynamic import only on pages that need 3D |
| Chart.js | ~50 KB | Dynamic import on dashboard page only |

## Code Splitting & Dynamic Imports

Split your code so users only download what they need for the current page.

### Route-Level Splitting (Next.js)

Next.js does this automatically — each page in the `app/` directory is a separate chunk. But you must avoid importing large components in shared layouts.

### Component-Level Splitting

```typescript
'use client';

import dynamic from 'next/dynamic';

// Heavy chart library — only loaded when the component renders
const HeavyChart = dynamic(() => import('@/components/HeavyChart'), {
  loading: () => <ChartSkeleton />,
  ssr: false, // Chart libraries often need browser APIs
});

export default function DashboardPage() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div>
      <button onClick={() => setShowChart(true)}>Show Chart</button>
      {showChart && <HeavyChart />}
    </div>
  );
}
```

### Named Exports with Dynamic Import

```typescript
const { format } = await import('date-fns');

// Or with dynamic:
const MarkdownEditor = dynamic(
  () => import('@/components/Editor').then((mod) => mod.MarkdownEditor)
);
```

## Image Optimization

Images are the #1 cause of large LCP. Next.js's `next/image` handles most of this automatically.

```tsx
import Image from 'next/image';

export default function Hero() {
  return (
    <Image
      src="/hero.webp"
      alt="Product screenshot"
      width={1200}
      height={675}
      priority // tells Next.js to preload this for LCP
      className="rounded-lg"
    />
  );
}
```

### Manual Optimization Checklist

| Technique | Impact | Effort |
|-----------|--------|--------|
| Use WebP/AVIF format | 25-35% smaller than JPEG | Low (automatic with next/image) |
| Set explicit width/height | Prevents CLS | Low (required by next/image) |
| Add `priority` to hero image | Improves LCP by 0.5-1s | Low |
| Lazy load below-fold images | Reduces initial payload | Automatic |
| Use responsive srcset | Serves correct size per viewport | Low (automatic with next/image) |
| Compress with TinyPNG/squoosh | 50-80% smaller | Medium (one-time batch) |

### Critical Image: The LCP Hero

```tsx
// ✅ This image should have priority
<Image src="/hero.jpg" alt="Hero" width={1200} height={675} priority />

// ❌ This image can lazy load
<Image src="/article.jpg" alt="Article" width={800} height={450} loading="lazy" />
```

## Font Optimization

Custom fonts block rendering. Optimize them aggressively.

```tsx
// app/layout.tsx
import { Inter, Roboto_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap', // Show text immediately with fallbackfont
  variable: '--font-inter',
});

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
});
```

### Font Optimization Rules

1. **Use `font-display: swap`** — text is visible immediately, font loads in background
2. **Subset fonts** — only load the characters you need (Latin, Cyrillic, etc.)
3. **Limit font weights** — each weight is a separate file. Stick to 1-2 weights
4. **Self-host fonts** — eliminates DNS lookup and connection to Google Fonts CDN
5. **Preload critical fonts** — `<link rel="preload" as="font">` for above-fold text

## Lighthouse CI — Enforcing Budgets

Lighthouse CI runs Lighthouse in CI and compares results against your budgets.

### Setup

```bash
npm install -D @lhci/cli
```

```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm run start',
      startServerReadyPattern: 'ready started server',
      url: [
        'http://localhost:3000',
        'http://localhost:3000/chapters/what-is-software',
        'http://localhost:3000/search',
      ],
      numberOfRuns: 3, // Run 3 times and take the median
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['error', { maxNumericValue: 200 }],
        'unused-javascript': ['warn', { maxLength: 0 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
```

### GitHub Action

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [pull_request]
jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run build
      - name: Run Lighthouse CI
        run: |
          npm install -g @lhci/cli
          lhci autorun
```

## The RAIL Model

RAIL is a user-centric performance model: **Response, Animation, Idle, Load**.

| Phase | Target | User Expectation |
|-------|--------|-----------------|
| **R**esponse | ≤ 100ms | Respond to user input instantly |
| **A**nimation | ≤ 16ms per frame (60fps) | Smooth 60fps animations |
| **I**dle | ≤ 50ms | Return control to main thread quickly |
| **L**oad | ≤ 1s for initial page | Content appears fast |

## Performance Culture

Performance is not a one-time fix — it's a culture.

1. **Add budgets to your CI** — reject PRs that violate budgets
2. **Monitor in production** — use Real User Monitoring (RUM) with web-vitals
3. **Profile before optimizing** — measure first, then optimize the biggest bottleneck
4. **Mobile-first** — test on a Moto G4 or slow 3G, not your MacBook Pro
5. **Document your budgets** — include them in your ADR and onboarding docs

## Verification

```bash
# Run Lighthouse locally
npx lhci collect --url=http://localhost:3000

# Analyze bundles
ANALYZE=true npm run build

# Check web vitals
npm run dev
# Open http://localhost:3000 and check console for vitals

# Run Lighthouse CI
npx lhci autorun
```
