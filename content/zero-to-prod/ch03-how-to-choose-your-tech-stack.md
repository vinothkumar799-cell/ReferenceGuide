---
title: How to Choose Your Tech Stack
subtitle: React vs. Vue vs. Angular; Web vs. Mobile vs. PWA; Node.js vs. Python
description: Decision trees for choosing your platform and technologies. Learn when to build a PWA vs. native mobile, how React compares to Vue, and why PostgreSQL beats MongoDB for most beginners.
estimatedTime: "1 hour"
difficulty: Beginner
prerequisites:
  - Chapters 1-2 completed
learningObjectives:
  - Decide between web app, mobile app, and PWA based on your idea
  - Compare React, Vue, and Angular for frontend development
  - Evaluate Flutter vs. React Native vs. native mobile
  - Choose between PostgreSQL and MongoDB for your data model
keyConcepts:
  - Web App vs. Mobile App vs. PWA
  - React vs. Vue vs. Angular
  - Flutter vs. React Native vs. Native
  - Node.js vs. Python vs. Go
  - PostgreSQL vs. MongoDB
  - Stack Decision Trees
---

# Chapter 3: How to Choose Your Tech Stack

## 3.1 The First Question: Web App, Mobile App, or PWA?

Before you pick a single technology, answer this: **Where will your users access your app?**

**Web App** (runs in a browser, no install needed)

- **Best for:** Content sites, SaaS products, dashboards, tools
- **Pro:** Instant access, no app store approval, easier to update
- **Con:** Limited access to phone features (camera, GPS, push notifications)
- **Example:** Notion, Figma, Gmail

**Mobile App** (installed from App Store / Google Play)

- **Best for:** Apps that need camera, GPS, offline mode, performance
- **Pro:** Full device access, better UX, push notifications
- **Con:** App store approval, multiple codebases (iOS + Android)
- **Example:** Instagram, Uber, WhatsApp

**PWA (Progressive Web App)** — A web app that can be "installed" on a phone's home screen

- **Best for:** Apps where you want the reach of the web but the feel of a native app
- **Pro:** No app store, works offline (with service workers), smaller download
- **Con:** Limited device API access, no iOS push notifications
- **Example:** Twitter Lite, Pinterest, Starbucks

**Decision rule:** Start with a web app or PWA if you're solo. Building for iOS and Android simultaneously as a beginner is expensive and slow.

## 3.2 Frontend Frameworks: React vs. Vue vs. Angular

If you're building a web app (or PWA), you need a frontend framework.

**React (The Industry Standard)**

- Created by Facebook (2013). The most popular frontend library with the biggest job market.
- **Pros:** Huge community, tons of tutorials, works with React Native (mobile), flexible
- **Cons:** Just a library (not a full framework) — you'll need to choose routing, state management, etc.
- **Use for:** Almost anything. Safest choice for beginners.
- **Learning curve:** Moderate — JSX and hooks take a week to click.

**Vue (The Beginner-Friendly Option)**

- Created by Evan You (2014). Designed to be approachable.
- **Pros:** Gentler learning curve, excellent documentation, great for smaller teams
- **Cons:** Smaller ecosystem than React, less corporate adoption
- **Use for:** Smaller projects, rapid prototyping, teams new to JavaScript frameworks
- **Learning curve:** Low — HTML templates feel natural.

**Angular (The Enterprise Powerhouse)**

- Created by Google (2010). A full framework (not a library).
- **Pros:** Everything included (routing, HTTP client, forms), TypeScript by default, opinionated
- **Cons:** Steep learning curve, verbose, overkill for small apps
- **Use for:** Large enterprise apps, teams that want strict conventions
- **Learning curve:** High — dependency injection, RxJS, decorators

**Our recommendation for this book:** **React**. It's the closest thing to a universal frontend technology. You can use it for web (React), mobile (React Native), and even desktop (Electron).

## 3.3 Mobile: Flutter vs. React Native vs. Native

You want a mobile app. You have three paths:

**React Native** (JavaScript → iOS + Android)

- Write in React, deploy to both platforms.
- **Pros:** Hot reloading, large community, same skills as React web
- **Cons:** Debugging native issues can be painful, performance gap for animations/games
- **Best for:** Cross-platform apps, teams that already know React

**Flutter** (Dart → iOS + Android, plus web and desktop)

- Written in Dart (Google's language). Renders its own widgets (no native UI components).
- **Pros:** Beautiful default UI, excellent performance, "write once, run anywhere"
- **Cons:** Dart is a new language to learn, larger app size, smaller ecosystem
- **Best for:** Visually rich apps, startups that want one codebase for all platforms

**Native** (Swift for iOS, Kotlin for Android)

- **Pros:** Best performance, full platform access, most polished UX
- **Cons:** Two codebases, two teams, slower development
- **Best for:** Performance-critical apps (games, video editing)

**Our recommendation:** Start with React if you're building a web app. Move to React Native if you need a mobile app later.

## 3.4 Backend Languages

| Language | Pros | Cons | Best For |
|----------|------|------|----------|
| **Node.js** (JavaScript) | Same language as frontend, fastest prototyping, huge package ecosystem (npm) | Single-threaded (bad for CPU-heavy tasks) | API servers, real-time apps, startups |
| **Python** | Easiest syntax, massive AI/ML ecosystem, Django is batteries-included | Slower than compiled languages, GIL limits parallelism | Data-heavy apps, AI/ML backends |
| **Go** | Blazing fast, compiled to single binary, excellent concurrency | Smaller ecosystem, stricter | High-performance APIs, microservices |
| **Rust** | Memory-safe, fastest, zero-cost abstractions | Very steep learning curve | Systems programming, performance-critical services |

**Our recommendation:** **Node.js**. You're already learning JavaScript for the frontend. Using it for the backend means one language — you can be a full-stack developer with a single skillset.

## 3.5 Databases: PostgreSQL vs. MongoDB

**PostgreSQL (SQL — Relational)**

- Think of an Excel spreadsheet with rows and columns, but with strict rules about what goes where.
- **When to choose:** Your data has clear relationships (Users have Orders, Orders have Items), you need transactions (payments that must succeed or fail together), data integrity is critical.
- **Examples:** Banking apps, e-commerce, SaaS products, social networks.
- **Pros:** Mature (30+ years), ACID compliant, excellent performance, great tooling.

**MongoDB (NoSQL — Document)**

- Think of a box of JSON files where each file can have a slightly different structure.
- **When to choose:** Your data structure changes frequently, you have hierarchical data (a blog post with nested comments), you're prototyping fast.
- **Examples:** Content management systems, real-time analytics, catalogs with varying attributes.
- **Pros:** Flexible schema, easy to scale horizontally, natural fit for Node.js (JSON everywhere).

**Our recommendation:** **PostgreSQL** for almost anything a beginner would build. It's harder to make a mess with SQL — the structure forces good habits.

## 3.6 Decision Trees for Common App Types

**Social Media App (Instagram clone)**

- Frontend: React (web) + React Native (mobile)
- Backend: Node.js + Express
- Database: PostgreSQL (user relationships, posts, likes, follows)
- Real-time: WebSockets for chat, BullMQ for notifications
- Auth: JWT + OAuth2 (Google login)
- Storage: AWS S3 for images/videos

**E-commerce Store (Shopify clone)**

- Frontend: React + Next.js (SEO matters)
- Backend: Node.js + Express
- Database: PostgreSQL (orders, inventory, cart — you need transactions)
- Payments: Stripe API
- Caching: Redis for product listings

**Fintech App (budget tracker)**

- Frontend: React (data-heavy dashboards)
- Backend: Node.js or Python
- Database: PostgreSQL (ACID transactions)
- Security: Rate limiting, input sanitization, audit logs

**IoT Dashboard (smart home control)**

- Frontend: React (real-time data visualization)
- Backend: Node.js (event-driven architecture)
- Database: MongoDB (time-series sensor data, varying device schemas)
- Real-time: WebSockets for live device status

**Content Platform (Medium clone)**

- Frontend: React + Next.js (SSR for SEO)
- Backend: Node.js + Express
- Database: PostgreSQL (authors, articles, tags, comments)
- Search: PostgreSQL full-text search or Elasticsearch

---

## Key Takeaways

- Choose your platform (web / mobile / PWA) before choosing technologies.
- React is the safest frontend choice for a beginner — it works everywhere.
- Node.js lets you use one language (JavaScript) for both frontend and backend.
- PostgreSQL is recommended over MongoDB for most beginner projects.
- Let your app's needs drive your choices, not hype.

## Common Pitfalls

- ❌ Picking a technology because it's "the new hot thing" — stick with established tools with large communities.
- ❌ Trying to learn everything at once — pick one stack (React + Node.js + PostgreSQL) and master it.
- ❌ Building a native mobile app as your very first project — start with a web app or PWA.
- ❌ Over-engineering — a startup doesn't need microservices, Kubernetes, or 20 npm packages on day one.
