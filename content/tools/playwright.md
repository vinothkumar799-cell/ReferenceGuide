---
title: Playwright
category: Testing
difficulty: Intermediate
---

## What It Is

Playwright is a cross-browser end-to-end (E2E) testing framework developed by Microsoft. It provides a unified API to automate Chromium, Firefox, and WebKit browsers with a single test script. Unlike older tools like Selenium, Playwright operates over the browser's native CDP (Chrome DevTools Protocol) and leverages **auto-waiting**, **network interception**, and **browser contexts** to produce reliable, non-flaky tests.

Playwright supports multiple programming languages (JavaScript/TypeScript, Python, C#, Java) and integrates seamlessly with popular CI/CD pipelines. Its built-in **Trace Viewer**, **Codegen**, and **Test Fixtures** make it a complete solution for modern web application testing.

## Why It's Used in This Textbook

Playwright is introduced in **Chapter 6** (Testing User Interfaces) and revisited in **Chapter 7** (Integration Testing). It serves as the primary tool for demonstrating:

- **Component-level interaction tests** that verify UI behaviour in isolation (Ch 6).
- **Full end-to-end workflows** that simulate real user journeys across multiple pages (Ch 7).
- **Integration with CI pipelines** to run visual regression and accessibility checks alongside functional tests.
- **The Page Object Model** pattern, which the textbook presents as a recommended architecture for maintainable test suites.

The textbook deliberately chooses Playwright over alternatives (Cypress, Puppeteer) because of its cross-browser support, its auto-wait mechanism (which eliminates arbitrary `sleep()` calls), and its built-in tracing for debugging flaky tests.

## Key Concepts Explained Simply

### E2E Testing

End-to-end testing validates an application's behaviour from the user's perspective. You open a browser, navigate through pages, fill forms, click buttons, and verify that the application state matches expectations. Playwright treats the browser as a black box and sends realistic interactions (clicks, keyboard input, navigation) to ensure the entire stack works together.

### Auto-Wait Mechanism

Traditional test tools require explicit `waitForElement` or `sleep` calls before interacting with elements. Playwright automatically waits for elements to be **visible**, **enabled**, and **stable** before performing actions. This means `page.click('#submit')` will wait until the element is attached to the DOM, visible, not hidden, not disabled, and not animating before issuing the click. Tests become shorter, more readable, and significantly less flaky.

### Trace Viewer

When a test fails, Playwright can record a **trace** — a complete log of every action, network request, console message, and DOM snapshot. The Trace Viewer opens this file in a web UI where you can step through each action, inspect the state before and after, and view the network waterfall. This replaces the need for video recordings and reduces debugging time from hours to minutes.

### Test Fixtures

Playwright's test runner extends the concept of fixtures from xUnit frameworks. A fixture is a reusable piece of test setup — like a logged-in page, a database row, or an API mock — that can be injected into any test. The textbook uses fixtures to create a `loggedInPage` fixture that handles authentication setup once and shares it across dozens of tests.

### CI Integration

Playwright can run browsers in headless mode (no visible window) and produce JUnit XML, JSON, or HTML reports. The textbook's CI examples show how to install Playwright's system dependencies on GitHub Actions, run tests sharded across multiple machines, and upload traces as build artifacts.

### Page Object Model

The Page Object Model (POM) is a design pattern that encapsulates page-specific selectors and interaction methods into reusable classes. When a button's selector changes, you update one file instead of hundreds of tests.

## Basic Usage Example

### Installation

```bash
npm init playwright@latest
```

This command scaffolds a new project with a configuration file, example tests, and the Playwright Test runner.

### Configuration (`playwright.config.ts`)

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['junit', { outputFile: 'results.xml' }],
  ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
});
```

### Basic Test

```typescript
import { test, expect } from '@playwright/test';

test('user can sign up and see the dashboard', async ({ page }) => {
  await page.goto('/signup');

  await page.fill('[data-testid="email"]', 'test@example.com');
  await page.fill('[data-testid="password"]', 'SecureP@ss1');
  await page.fill('[data-testid="confirm-password"]', 'SecureP@ss1');

  await page.click('[data-testid="signup-submit"]');

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.locator('[data-testid="welcome"]')).toContainText(
    'Welcome, test@example.com'
  );
});
```

### Page Object Model Example

```typescript
// pages/auth-page.ts
import { Page, Locator } from '@playwright/test';

export class AuthPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.locator('[data-testid="email"]');
    this.passwordInput = page.locator('[data-testid="password"]');
    this.submitButton = page.locator('[data-testid="signup-submit"]');
  }

  async signUp(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

// tests/auth.spec.ts
import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/auth-page';

test('sign up with POM', async ({ page }) => {
  const auth = new AuthPage(page);
  await page.goto('/signup');
  await auth.signUp('user@example.com', 'P@ssw0rd');
  await expect(page).toHaveURL(/\/dashboard/);
});
```

### Using Test Fixtures

```typescript
// fixtures.ts
import { test as base } from '@playwright/test';
import { AuthPage } from './pages/auth-page';

export const test = base.extend<{ authPage: AuthPage }>({
  authPage: async ({ page }, use) => {
    const auth = new AuthPage(page);
    await page.goto('/signup');
    await auth.signUp('test@example.com', 'P@ssw0rd');
    await use(auth);
  },
});

// tests/dashboard.spec.ts
import { test, expect } from '../fixtures';

test('dashboard shows user details', async ({ authPage, page }) => {
  await expect(page.locator('[data-testid="user-email"]')).toHaveText(
    'test@example.com'
  );
});
```

### Debugging with Trace Viewer

```bash
# Run with tracing enabled
npx playwright test --trace on

# Open the last trace
npx playwright show-trace
```

### CI Integration (GitHub Actions)

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## Related Tools Mentioned in the Textbook

- **Testcontainers** — Used alongside Playwright in Chapter 7 to spin up real PostgreSQL and Redis containers during E2E tests, ensuring the test environment matches production.
- **Pact** — While Playwright validates the frontend, Pact (Chapter 7) validates the contracts between frontend and backend microservices. The two tools complement each other: Playwright ensures the UI works, Pact ensures the API contract is honoured.
- **k6 / Locust** — After Playwright verifies functional correctness, k6 (Chapter 11) verifies the system can handle the expected load.
- **Prometheus** — Traces and metrics from Playwright test runs can be exported alongside application metrics collected by Prometheus (Chapter 9) to correlate test failures with production anomalies.
