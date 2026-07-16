---
title: Internationalization & Localization
subtitle: i18n routing, RTL support, locale formatting, AI translation
description: Reach a global audience. Set up locale-based routing with next-intl, manage translation files, handle locale-specific date/number/currency formatting, support RTL layouts, and use AI to generate translations.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 1-7 completed
  - Frontend development basics
learningObjectives:
  - Set up locale-based routing with next-intl
  - Structure and maintain translation JSON files
  - Format dates, numbers, currencies, and plurals per locale
  - Implement RTL layout support with mirrored utilities
  - Use AI agents to generate and review translations
  - Test i18n coverage with automated checks
keyConcepts:
  - i18n vs l10n
  - Locale-Based Routing
  - Translation File Management
  - ICU Message Syntax
  - RTL Layout Mirroring
  - Locale-Aware Formatting (Intl API)
  - AI-Powered Translation
  - i18n Testing & Coverage
---

## i18n vs l10n — What's the Difference?

| Term | Meaning | What You Do |
|------|---------|-------------|
| **i18n** | Internationalization | Architect your app to support multiple locales |
| **l10n** | Localization | Translate content and adapt formatting per locale |

Think of i18n as the _plumbing_ and l10n as the _content_. You must do i18n first — you can't localize an app that wasn't built for it.

## Setting Up Locale-Based Routing

### next-intl Setup

```bash
npm install next-intl
```

### Directory Structure

```
src/
  app/
    [locale]/
      layout.tsx     # Root layout per locale
      page.tsx       # Homepage per locale
      chapters/
        [slug]/
          page.tsx   # Chapter pages per locale
  i18n/
    messages/
      en.json        # English translations
      es.json        # Spanish translations
      fr.json        # French translations
      ar.json        # Arabic translations (RTL)
    routing.ts       # Locale configuration
    request.ts       # Request-time locale detection
```

### Configuration

```typescript
// i18n/routing.ts
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'es', 'fr', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'as-needed', // /about → English, /es/about → Spanish
  localeDetection: true,      // Detect from browser Accept-Language header
});
```

### Middleware

```typescript
// middleware.ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
```

### Root Layout

```typescript
// app/[locale]/layout.tsx
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const messages = await getMessages();
  const direction = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={direction}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

## Translation File Management

### Message Structure

```json
// messages/en.json
{
  "common": {
    "nav": {
      "chapters": "Chapters",
      "tools": "Tools",
      "search": "Search"
    },
    "actions": {
      "save": "Save",
      "cancel": "Cancel",
      "delete": "Delete"
    }
  },
  "home": {
    "hero": {
      "title": "Build Production-Grade Software with AI Agents",
      "subtitle": "A complete textbook for beginners.",
      "cta": "Start Learning"
    }
  },
  "chapters": {
    "estimatedTime": "{time} hours",
    "difficulty": {
      "beginner": "Beginner",
      "intermediate": "Intermediate",
      "advanced": "Advanced"
    }
  }
}
```

### Using Messages in Components

```tsx
import { useTranslations } from 'next-intl';

export default function NavBar() {
  const t = useTranslations('common.nav');

  return (
    <nav>
      <a href="/chapters">{t('chapters')}</a>
      <a href="/tools">{t('tools')}</a>
      <button>{t('search')}</button>
    </nav>
  );
}
```

### ICU Message Syntax — Plurals and Selects

```json
{
  "cart": {
    "items": "{count, plural, =0 {No items} one {# item} other {# items}}",
    "price": "The price is {price, number, USD}",
    "date": "Added on {date, date, medium}"
  }
}
```

```tsx
function CartSummary({ count, price, date }: Props) {
  const t = useTranslations('cart');
  return (
    <p>
      {t('items', { count })}
      {t('price', { price })}
      {t('date', { date })}
    </p>
  );
}
```

## Locale-Aware Formatting with the Intl API

The browser's built-in `Intl` API handles formatting without any library.

### Dates

```typescript
const date = new Date('2026-07-16');

new Intl.DateTimeFormat('en-US').format(date);   // "7/16/2026"
new Intl.DateTimeFormat('en-GB').format(date);   // "16/07/2026"
new Intl.DateTimeFormat('de-DE').format(date);   // "16.7.2026"
new Intl.DateTimeFormat('ja-JP').format(date);   // "2026/7/16"

// With options
new Intl.DateTimeFormat('en-US', {
  dateStyle: 'full',
  timeStyle: 'short',
}).format(date); // "Thursday, July 16, 2026 at 12:00 AM"
```

### Numbers and Currencies

```typescript
const amount = 1234567.89;

new Intl.NumberFormat('en-US').format(amount);    // "1,234,567.89"
new Intl.NumberFormat('de-DE').format(amount);    // "1.234.567,89"
new Intl.NumberFormat('ar-SA').format(amount);    // "١٬٢٣٤٬٥٦٧٫٨٩"

new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
}).format(amount); // "$1,234,567.89"

new Intl.NumberFormat('en-US', {
  style: 'percent',
}).format(0.75); // "75%"
```

## RTL Layout Support

Right-to-left languages (Arabic, Hebrew, Urdu) require mirrored layouts.

### Tailwind CSS RTL Utilities

```tsx
// With Tailwind, use logical properties
<div className="flex flex-row items-center gap-4">
  <Icon className="me-2" /> {/* margin-inline-end: 0.5rem */}
  <span>Text</span>
  <span className="ms-auto">{/* margin-inline-start: auto */}</span>
</div>
```

```css
/* tailwind.config.js */
module.exports = {
  future: {
    // Enable logical properties
  },
  theme: {
    extend: {
      // RTL-specific overrides
    },
  },
};
```

### CSS Logical Properties

| Physical | Logical (RTL-safe) |
|----------|-------------------|
| `margin-left` | `margin-inline-start` |
| `margin-right` | `margin-inline-end` |
| `padding-left` | `padding-inline-start` |
| `text-align: left` | `text-align: start` |
| `border-left` | `border-inline-start` |
| `float: left` | `float: inline-start` |

### Testing RTL

```typescript
test('layout mirrors in RTL mode', async ({ page }) => {
  await page.goto('/ar');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('dir', 'rtl');

  const sidebar = page.locator('aside');
  // In RTL, the sidebar should be on the right
  await expect(sidebar).toHaveCSS('right', '0px');
});
```

## AI-Powered Translation

Use AI agents to generate and review translations, saving hours of manual work.

### Generating Translations with AI

```typescript
// scripts/generate-translations.ts
import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI();

async function translateMessages(
  sourceLang: string,
  targetLang: string,
  messages: Record<string, any>
): Promise<Record<string, any>> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a professional translator. Translate the following i18n JSON from ${sourceLang} to ${targetLang}. Preserve all ICU message syntax (plural, select, number, date) exactly. Return only valid JSON.`,
      },
      {
        role: 'user',
        content: JSON.stringify(messages, null, 2),
      },
    ],
    response_format: { type: 'json_object' },
  });

  return JSON.parse(response.choices[0].message.content!);
}

// Usage
const en = JSON.parse(fs.readFileSync('messages/en.json', 'utf8'));
const es = await translateMessages('English', 'Spanish', en);
fs.writeFileSync('messages/es.json', JSON.stringify(es, null, 2));
```

### AI Translation Checklist

- [ ] ICU syntax preserved (plural/select cases intact)
- [ ] Variables (`{name}`, `{count}`) not translated
- [ ] Key names unchanged (only values translated)
- [ ] Namespacing structure preserved
- [ ] Human review of AI output before shipping

## Testing i18n Coverage

### Coverage Check

```typescript
// scripts/check-i18n-coverage.ts
import fs from 'fs';

const locales = ['en', 'es', 'fr', 'ar'];
const messages = locales.map((l) => ({
  locale: l,
  data: JSON.parse(fs.readFileSync(`messages/${l}.json`, 'utf8')),
}));

function flattenKeys(obj: any, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? flattenKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`]
  );
}

const enKeys = new Set(flattenKeys(messages[0].data));

for (const { locale, data } of messages.slice(1)) {
  const localeKeys = new Set(flattenKeys(data));
  const missing = [...enKeys].filter((k) => !localeKeys.has(k));
  const extra = [...localeKeys].filter((k) => !enKeys.has(k));

  if (missing.length > 0) {
    console.log(`Missing keys in ${locale}:`, missing);
  }
  if (extra.length > 0) {
    console.log(`Extra keys in ${locale}:`, extra);
  }
}
```

### Automated Test

```typescript
test('all locales have complete translations', async ({ page }) => {
  const response = await page.request.get('/api/i18n/coverage');
  const coverage = await response.json();

  for (const locale of ['es', 'fr', 'ar']) {
    expect(coverage[locale].missingKeys).toEqual([]);
    expect(coverage[locale].coverage).toBeGreaterThanOrEqual(95);
  }
});
```

## Locale Switcher Component

```tsx
'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';

const locales = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'es', label: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
];

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const switchLocale = (nextLocale: string) => {
    startTransition(() => {
      // Replace current locale in pathname with new locale
      const newPath = pathname.replace(`/${locale}`, `/${nextLocale}`);
      router.replace(newPath);
    });
  };

  return (
    <select
      value={locale}
      onChange={(e) => switchLocale(e.target.value)}
      disabled={isPending}
      aria-label="Select language"
    >
      {locales.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
```

## Verification

```bash
# Check translation coverage
node scripts/check-i18n-coverage.mjs

# Test RTL rendering
npx playwright test tests/rtl-layout.spec.ts

# Verify locale routing
curl -H "Accept-Language: es" http://localhost:3000

# AI-translate a new locale
node scripts/generate-translations.mjs --target fr

# Run i18n integration tests
npx playwright test tests/i18n.spec.ts
```
