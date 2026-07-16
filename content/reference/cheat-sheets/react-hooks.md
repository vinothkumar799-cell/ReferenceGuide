---
title: React Hooks
---

## useState

```tsx
const [state, setState] = useState<T>(initialValue);
// setState(newValue)     — replace
// setState(prev => ...)  — functional update
```

## useEffect

```tsx
useEffect(() => {
  // run on mount + dependency changes
  return () => { /* cleanup */ };
}, [deps]); // omit = every render, [] = once only
```

## useRef

```tsx
const ref = useRef<T>(initialValue);
// ref.current — mutable, persists across renders, no re-render
```

## useContext

```tsx
const value = useContext(MyContext);
// Requires a provider ancestor: <MyContext.Provider value={...}>
```

## useMemo

```tsx
const memoized = useMemo(() => computeExpensive(a, b), [a, b]);
```

## useCallback

```tsx
const memoizedFn = useCallback(() => { doSomething(a, b); }, [a, b]);
```

## Custom Hooks Pattern

```tsx
function useCustomHook(param: T): Result {
  const [data, setData] = useState<Result | null>(null);
  useEffect(() => { fetchData(param).then(setData); }, [param]);
  return data;
}
```

## Rules of Hooks

- Call hooks at the top level (not in loops, conditions, or nested functions)
- Only call hooks from React function components or custom hooks
