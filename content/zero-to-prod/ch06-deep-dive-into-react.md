---
title: Deep Dive into React.js
subtitle: Components, Props, State, and Hooks
description: Learn React from the ground up. Understand components as reusable LEGO bricks, manage dynamic data with state and props, and use hooks like useState and useEffect to build interactive UIs.
estimatedTime: "3-4 hours"
difficulty: Beginner
prerequisites:
  - Chapter 5 completed
  - Basic JavaScript comfort
learningObjectives:
  - Create and compose React components
  - Pass data between components using props
  - Manage dynamic data with useState
  - Handle side effects with useEffect
  - Understand the Virtual DOM and why React is fast
keyConcepts:
  - Components & JSX
  - Props (Inputs to Components)
  - State (Data That Changes)
  - useState Hook
  - useEffect Hook
  - Virtual DOM
---

# Chapter 6: Deep Dive into React.js

## 6.1 The LEGO Analogy

Imagine you're building a LEGO castle. You have individual pieces (bricks, windows, doors, flags) that you combine to build larger structures (walls, towers, gates), which eventually form the complete castle.

React works the same way:

- **Components** are your LEGO pieces — small, reusable, self-contained building blocks.
- **Props** are the instructions on each piece — "I'm a red 2x4 brick," "I'm a blue window."
- **State** is what changes over time — the drawbridge going up and down, a light turning on and off.

## 6.2 What is React?

React is a JavaScript **library** (not a full framework) for building user interfaces. It was created by Facebook in 2013 and is now the most popular frontend library in the world.

**Why React?**

1. **Declarative** — You describe what the UI should look like, and React figures out how to update the DOM efficiently.
2. **Component-Based** — Encapsulated components manage their own state and compose to make complex UIs.
3. **Learn Once, Write Anywhere** — React skills transfer to web (React), mobile (React Native), and desktop (Electron).

## 6.3 Setting Up a React Project

The easiest way to start a React project is with Vite (a modern build tool):

```bash
npm create vite@latest my-react-app -- --template react
cd my-react-app
npm install
npm run dev
```

This creates a project with this structure:

```
my-react-app/
├── src/
│   ├── App.jsx       # Your main application component
│   ├── main.jsx      # Entry point — renders App into the DOM
│   └── index.css     # Global styles
├── index.html
├── package.json
└── vite.config.js
```

## 6.4 JSX — JavaScript + HTML

JSX lets you write HTML-like syntax inside JavaScript. It's the most distinctive feature of React.

```jsx
function Welcome() {
  return (
    <div className="greeting">
      <h1>Hello, World!</h1>
      <p>This is JSX. It looks like HTML, but it's JavaScript.</p>
    </div>
  );
}
```

**Key JSX rules:**

- Use `className` instead of `class` (because `class` is a reserved word in JavaScript)
- Use `{ }` to embed JavaScript expressions: `<h1>Hello, {name}!</h1>`
- Self-closing tags must have a slash: `<img />`, `<br />`
- Return a single parent element (or use `<> </>` fragments)

## 6.5 Components

A component is a function that returns JSX. It's that simple.

```jsx
// A basic component
function Header() {
  return (
    <header>
      <h1>My App</h1>
      <nav>
        <a href="/">Home</a>
        <a href="/about">About</a>
      </nav>
    </header>
  );
}

// A component that uses another component
function Layout() {
  return (
    <div>
      <Header />
      <main>
        <p>This is the page content.</p>
      </main>
    </div>
  );
}
```

**Component naming:** Always start with a capital letter. React treats lowercase tags as HTML elements (`<div>`, `<p>`) and capital tags as components (`<Header>`, `<UserProfile>`).

## 6.6 Props — Passing Data to Components

Props (short for "properties") are how you pass data from a parent component to a child component.

```jsx
// Parent passes props
function App() {
  return (
    <div>
      <UserCard name="Alice" age={30} isVerified={true} />
      <UserCard name="Bob" age={25} isVerified={false} />
    </div>
  );
}

// Child receives props as a single object
function UserCard(props) {
  return (
    <div className="card">
      <h2>{props.name}</h2>
      <p>Age: {props.age}</p>
      {props.isVerified && <span>✓ Verified</span>}
    </div>
  );
}

// Destructuring props is more common
function UserCard({ name, age, isVerified }) {
  return (
    <div className="card">
      <h2>{name}</h2>
      <p>Age: {age}</p>
      {isVerified && <span>✓ Verified</span>}
    </div>
  );
}
```

**Props flow downward** — from parent to child. Think of them as arguments to a function. A component cannot change its own props (they're read-only).

## 6.7 State — Data That Changes Over Time

State is data that can change. When state changes, React re-renders the component to reflect the new data.

```jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0); // Initial value is 0

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(count - 1)}>-1</button>
    </div>
  );
}
```

**The useState Hook:**

- `useState(initialValue)` returns an array with two elements:
  1. The current state value
  2. A function to update it
- Call the update function with the new value to trigger a re-render
- Never modify state directly — always use the setter function

**State is local to the component.** Each instance of a component has its own state:

```jsx
function App() {
  return (
    <div>
      <Counter /> {/* Has its own count, starts at 0 */}
      <Counter /> {/* Has its own count, starts at 0 */}
    </div>
  );
}
```

## 6.8 Forms and State

State is essential for form inputs:

```jsx
function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault(); // Stop the page from refreshing
    console.log('Logging in with:', email, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit">Login</button>
    </form>
  );
}
```

This pattern — `value` bound to state, `onChange` updates state — is called a **controlled component**.

## 6.9 The useEffect Hook

`useEffect` lets you run side effects after rendering — fetching data, setting up subscriptions, updating the document title.

```jsx
import { useState, useEffect } from 'react';

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      const response = await fetch(`/api/users/${userId}`);
      const data = await response.json();
      setUser(data);
      setLoading(false);
    }

    fetchUser();
  }, [userId]); // Only re-run when userId changes

  if (loading) return <p>Loading...</p>;
  return <h1>{user.name}</h1>;
}
```

**The dependency array** (`[userId]` above) controls when the effect runs:

- **No array:** `useEffect(() => { })` — Runs after every render
- **Empty array:** `useEffect(() => { }, [])` — Runs once after the first render (like `componentDidMount`)
- **With values:** `useEffect(() => { }, [a, b])` — Runs when `a` or `b` change

## 6.10 The Virtual DOM

React keeps a lightweight copy of the DOM in memory — this is the **Virtual DOM**. When state changes:

1. React creates a new Virtual DOM tree
2. It compares (diffs) the new tree with the previous one
3. It calculates the minimum set of DOM changes needed
4. It applies only those changes to the real DOM

**Analogy:** Instead of rebuilding the entire house every time you move a chair, React figures out that only the chair needs to move and does that one thing. This makes React fast even with complex UIs.

## 6.11 Component Composition

In React, you compose complex UIs by nesting simple components:

```jsx
function App() {
  return (
    <Page>
      <Header />
      <Sidebar>
        <NavItem href="/" label="Home" />
        <NavItem href="/about" label="About" />
        <NavItem href="/contact" label="Contact" />
      </Sidebar>
      <MainContent>
        <Card title="Welcome">
          <p>This is the main content area.</p>
        </Card>
      </MainContent>
      <Footer />
    </Page>
  );
}
```

This compositional approach means each component is small, focused, and testable.

---

## Key Takeaways

- Components are functions that return JSX. Compose them like LEGO bricks.
- Props are read-only data passed from parent to child.
- State is data that changes over time. `useState` returns a value and its setter.
- `useEffect` runs side effects after rendering. The dependency array controls when.
- The Virtual DOM makes React efficient by minimizing real DOM updates.

## Common Pitfalls

- ❌ Modifying state directly: `count = 5` instead of `setCount(5)`. React won't re-render if you mutate directly.
- ❌ Forgetting the dependency array in `useEffect` — causes infinite loops or stale data.
- ❌ Calling hooks conditionally — hooks must be called in the same order every render.
- ❌ Putting too much state in a single component — split into smaller components with their own state.
- ❌ Using `index` as a key in lists — use a stable, unique identifier instead.
