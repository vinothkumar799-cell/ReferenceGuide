---
title: State Management
subtitle: Context API, Redux Toolkit, and When to Use Each
description: Learn to manage global application state. Start with lifting state and the Context API, then understand when (and when not) to reach for Redux Toolkit or simpler alternatives like Zustand.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapter 6 completed
  - Understanding of props and state
learningObjectives:
  - Lift state up to share data between components
  - Use the Context API to avoid prop drilling
  - Implement Redux Toolkit for complex global state
  - Evaluate simpler alternatives like Zustand
  - Know when state management libraries are overkill
keyConcepts:
  - Lifting State Up
  - Prop Drilling Problem
  - Context API
  - Redux Toolkit
  - Zustand & Jotai
  - When to Use Global State
---

# Chapter 8: State Management

## 8.1 The Office Memo Analogy

Imagine you work in an office building. Different departments (components) need to share information.

- **Lifting State Up** is like two colleagues sharing a document by keeping it on a shared desk between them.
- **Context API** is like sending a company-wide email — everyone gets it, but only those who need it read it.
- **Redux** is like a central filing room with a dedicated librarian — every request goes through a single, predictable process.

Which one you choose depends on how big your company is and how many people need the information.

## 8.2 The Problem: Prop Drilling

"Prop drilling" is when you pass data through multiple layers of components that don't need it, just to get it to a deeply nested component:

```jsx
function App() {
  const [user, setUser] = useState(null);
  return <Layout user={user} setUser={setUser} />;
}

function Layout({ user, setUser }) {
  return (
    <div>
      <Header user={user} />
      <Main user={user} setUser={setUser} /> {/* Main doesn't use user itself */}
    </div>
  );
}

function Main({ user, setUser }) {
  return (
    <main>
      <Profile user={user} setUser={setUser} /> {/* Profile is where we need it */}
    </main>
  );
}

function Profile({ user, setUser }) {
  return <div>{user.name}</div>;
}
```

`Layout` and `Main` are just middlemen — they don't use `user` but have to pass it through. This is prop drilling.

## 8.3 Lifting State Up

Sometimes the simplest solution is the best. If two sibling components need to share state, move that state to their closest common parent:

```jsx
function Parent() {
  const [value, setValue] = useState('');

  return (
    <div>
      <Input value={value} onChange={setValue} />
      <Display value={value} />
    </div>
  );
}

function Input({ value, onChange }) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} />;
}

function Display({ value }) {
  return <p>You typed: {value}</p>;
}
```

When state is only 1-2 levels deep, lifting state is the cleanest approach.

## 8.4 Context API — Avoiding Prop Drilling

Context lets you broadcast data to any component in the tree without passing it through every level:

```jsx
import { createContext, useContext, useState } from 'react';

// 1. Create the context
const UserContext = createContext(null);

// 2. Provider wraps the tree and provides the value
function App() {
  const [user, setUser] = useState(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Layout />
    </UserContext.Provider>
  );
}

// 3. Any descendant can consume the context
function Profile() {
  const { user } = useContext(UserContext);
  return <div>{user?.name ?? 'Not logged in'}</div>;
}
```

**When to use Context:**
- Theme (dark/light mode)
- Authentication state (current user)
- Locale/language preferences
- Any state needed by many components at different nesting levels

**When NOT to use Context:**
- Frequently changing data (every context update re-renders all consumers)
- Highly complex state logic (use Redux instead)
- State only needed by 1-2 components (just use props)

## 8.5 Redux Toolkit — For Complex Global State

Redux is a state management library with a predictable, centralized store. Redux Toolkit (RTK) is the modern, simplified way to use it.

**Core concepts:**

1. **Store** — A single JavaScript object holding all global state
2. **Slice** — A piece of the store with its own state and reducers
3. **Action** — A plain object describing what happened: `{ type: 'todos/add', payload: 'Buy milk' }`
4. **Reducer** — A function that takes current state + action and returns new state
5. **Dispatch** — The function you call to send actions to the store
6. **Selector** — A function that extracts specific data from the store

**Setting up Redux Toolkit:**

```bash
npm install @reduxjs/toolkit react-redux
```

**Creating a slice:**

```javascript
// src/store/todoSlice.js
import { createSlice } from '@reduxjs/toolkit';

const todoSlice = createSlice({
  name: 'todos',
  initialState: { items: [], filter: 'all' },
  reducers: {
    addTodo: (state, action) => {
      state.items.push({ id: Date.now(), text: action.payload, completed: false });
    },
    toggleTodo: (state, action) => {
      const todo = state.items.find(t => t.id === action.payload);
      if (todo) todo.completed = !todo.completed;
    },
    setFilter: (state, action) => {
      state.filter = action.payload;
    },
  },
});

export const { addTodo, toggleTodo, setFilter } = todoSlice.actions;
export default todoSlice.reducer;
```

**Configuring the store:**

```javascript
// src/store/index.js
import { configureStore } from '@reduxjs/toolkit';
import todoReducer from './todoSlice';

export const store = configureStore({
  reducer: {
    todos: todoReducer,
  },
});
```

**Providing the store to React:**

```jsx
// src/main.jsx
import { Provider } from 'react-redux';
import { store } from './store';

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>
);
```

**Using Redux in a component:**

```jsx
import { useSelector, useDispatch } from 'react-redux';
import { addTodo, toggleTodo } from './store/todoSlice';

function TodoList() {
  const items = useSelector((state) => state.todos.items);
  const dispatch = useDispatch();

  const [text, setText] = useState('');

  const handleAdd = () => {
    dispatch(addTodo(text));
    setText('');
  };

  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={handleAdd}>Add</button>
      {items.map(todo => (
        <div key={todo.id} onClick={() => dispatch(toggleTodo(todo.id))}>
          {todo.completed ? '✅' : '⬜'} {todo.text}
        </div>
      ))}
    </div>
  );
}
```

## 8.6 Simpler Alternatives

**Zustand** — A minimal, hook-based state management library:

```bash
npm install zustand
```

```javascript
import { create } from 'zustand';

const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
}));

function Counter() {
  const count = useStore((state) => state.count);
  const increment = useStore((state) => state.increment);
  return <button onClick={increment}>{count}</button>;
}
```

No provider, no boilerplate, no actions or reducers. Just a hook.

## 8.7 Decision Guide

| Situation | Solution |
|-----------|----------|
| State shared between 2-3 nearby components | Lifting state up |
| State needed by many components at different depths | Context API |
| Complex state logic with frequent updates | Redux Toolkit |
| Multiple data sources that need caching | TanStack Query (React Query) |
| Simple global state, want minimal code | Zustand |
| Form state | React Hook Form |

---

## Key Takeaways

- Prop drilling is passing data through components that don't need it — solve it with Context or Redux.
- Context API is built into React and works well for theme, auth, and locale.
- Redux Toolkit provides a predictable, centralized store with DevTools support.
- Zustand is a simpler alternative with no providers or boilerplate.
- Not every app needs Redux — start with lifting state, add Context when needed, and only reach for Redux when Context isn't enough.

## Common Pitfalls

- ❌ Using Redux for everything — it adds complexity. Start simple.
- ❌ Putting all state in a single Context — split contexts to avoid unnecessary re-renders.
- ❌ Mutating state in Redux with RTK — RTK uses Immer, so you can safely mutate. Without Immer, never mutate.
- ❌ Forgetting that Context consumers re-render when the value changes — memoize the value if needed.
- ❌ Putting server state (API data) in Redux — use React Query or SWR for that instead.
