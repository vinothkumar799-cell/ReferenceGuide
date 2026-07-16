---
title: TypeScript Types
---

## Primitives

```typescript
let name: string = 'hello';
let age: number = 30;
let isDone: boolean = true;
let data: null = null;
let value: undefined = undefined;
let id: string | number = 'abc'; // union
```

## Arrays & Tuples

```typescript
let list: number[] = [1, 2, 3];
let items: Array<string> = ['a', 'b'];
let pair: [string, number] = ['x', 1];
```

## Objects & Interfaces

```typescript
interface User {
  id: string;
  name: string;
  email?: string;       // optional
  readonly createdAt: Date;
}

type Point = { x: number; y: number };
```

## Unions & Intersections

```typescript
type Status = 'idle' | 'loading' | 'success' | 'error';
type Named = { name: string };
type Aged = { age: number };
type Person = Named & Aged; // intersection
```

## Generics

```typescript
function identity<T>(arg: T): T { return arg; }
interface ApiResponse<T> { data: T; error?: string; }
```

## Utility Types

```typescript
Partial<T>     // all properties optional
Required<T>    // all properties required
Pick<T, K>     // subset of keys
Omit<T, K>     // remove keys
Record<K, V>   // object type
ReturnType<T>  // return type of function
```

## Type Guards

```typescript
if (typeof x === 'string') { /* narrowed */ }
if ('name' in obj) { /* property check */ }
if (Array.isArray(val)) { /* array check */ }
```
