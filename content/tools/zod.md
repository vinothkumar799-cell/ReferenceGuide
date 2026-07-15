---
title: Zod
category: Backend
difficulty: Beginner
---

## What It Is

Zod is a **TypeScript-first schema declaration and validation library**. You define a schema once and get:

- **Runtime validation** — guarantees that external data (API payloads, form submissions, environment variables) matches your expected shape.
- **TypeScript type inference** — `z.infer<typeof mySchema>` produces the exact type, so you never write duplicate interfaces.
- **Detailed error messages** — nested paths, union discrimination, and custom error messages out of the box.

Unlike Joi or Yup, Zod puts TypeScript at the centre. Its API mirrors TypeScript's type system closely: `z.object` for interfaces, `z.union` for union types, `z.array` for arrays, and so on.

## Why It's Used in This Textbook

- **Chapter 4** (API Contracts) — Zod schemas define the request/response shapes of every API endpoint, and can be converted to OpenAPI 3.1 components via `zod-to-json-schema`.
- **Chapter 5** (Server-Side Development) — Zod validates incoming requests in Node.js middleware, replacing manual `if/else` checks.
- **Chapter 6** (Data Handling) — React Hook Form's `zodResolver` uses Zod schemas for client-side validation, sharing the same rules as the server.

Zod is the **unified validation layer** that connects frontend forms, API contracts, and database models throughout the textbook.

## Key Concepts

### Schema Definition

Zod schemas are built by composing primitives:

```ts
import { z } from 'zod'

// Primitives
z.string()
z.number()
z.boolean()
z.null()
z.undefined()

// Composed
const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  age: z.number().int().positive().optional(),
  role: z.enum(['admin', 'user']),
})
```

### Type Inference

Replace handwritten TypeScript interfaces with inferred types:

```ts
const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
})

// Equivalent to: type User = { id: string; email: string }
type User = z.infer<typeof UserSchema>

// Strict mode — rejects unknown keys
const StrictUserSchema = UserSchema.strict()
```

### Validation and Error Handling

Call `.parse()` to validate and get typed data, or `.safeParse()` to handle errors without try/catch.

```ts
const result = UserSchema.safeParse({ id: 'abc', email: 'bad' })

if (!result.success) {
  // result.error is a ZodError with formatted issues
  console.log(result.error.flatten())
  // {
  //   fieldErrors: {
  //     id: ['Invalid uuid'],
  //     email: ['Invalid email'],
  //   },
  //   formErrors: [],
  // }
} else {
  // result.data is typed as z.infer<typeof UserSchema>
  console.log(result.data.email)
}
```

`.parse()` throws `ZodError` on failure — useful in contexts where invalid data should abort execution (e.g. server middleware).

### Transformation

Zod can transform values during parsing using `.transform()` or built-in methods like `.pipe()`. This is useful for coercing strings to numbers, trimming whitespace, or normalising formats.

```ts
const SlugSchema = z
  .string()
  .transform((s) => s.toLowerCase().replace(/\s+/g, '-'))

const DateSchema = z
  .string()
  .datetime()
  .transform((s) => new Date(s))

// Chaining with pipe
const PositiveInt = z
  .string()
  .pipe(z.coerce.number().int().positive())
```

### Refinement

`.refine()` lets you add custom validation logic that depends on the whole object, not just individual fields. This is how you implement cross-field rules like password confirmation.

```ts
const PasswordSchema = z
  .object({
    password: z.string().min(8),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'], // which field to attach the error to
  })
```

For more complex logic, use `.superRefine()` which gives you access to a `ctx.addIssue` API and supports async validators.

## Basic Usage Example

A complete validation pipeline: parse an incoming API request body with error handling.

```ts
import { z } from 'zod'

// Define schema
const CreateUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  age: z.number().int().min(13).max(120).optional(),
  preferences: z.object({
    newsletter: z.boolean().default(false),
    theme: z.enum(['light', 'dark']).default('light'),
  }),
})

// TypeScript type from schema
type CreateUserInput = z.infer<typeof CreateUserSchema>

// Validator function used in an Express/Fastify route handler
function validateCreateUser(body: unknown): CreateUserInput {
  const result = CreateUserSchema.safeParse(body)

  if (!result.success) {
    // Format errors and throw
    const fieldErrors = result.error.flatten().fieldErrors
    throw new ValidationError(fieldErrors)
  }

  return result.data
}

// Usage in a route handler
app.post('/users', (req, res) => {
  try {
    const data = validateCreateUser(req.body)
    // data is fully typed, validated, with defaults applied
    res.status(201).json(data)
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ errors: err.fieldErrors })
    }
  }
})

// Async validation (e.g. check email uniqueness)
const UniqueEmailSchema = z.string().email().superRefine(async (email, ctx) => {
  const exists = await db.user.findUnique({ where: { email } })
  if (exists) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Email already registered',
    })
  }
})
```

### Schema Composition and Reuse

Zod schemas can be extended, merged, and partially applied — reflecting composable API design.

```ts
const TimestampsSchema = z.object({
  createdAt: z.date(),
  updatedAt: z.date(),
})

const UserResponseSchema = UserSchema.merge(TimestampsSchema)

// Partial for PATCH endpoints
const UserUpdateSchema = UserSchema.partial()

// Pick and omit
const UserPublicSchema = UserSchema.omit({ password: true })

// Discriminated unions
const EventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('click'), x: z.number(), y: z.number() }),
  z.object({ type: z.literal('scroll'), deltaY: z.number() }),
])
```

## Related Tools

- **React Hook Form** (Ch 6) — `zodResolver` connects Zod schemas to form validation.
- **Prisma ORM** (Ch 5) — `zod-prisma-types` generates Zod schemas from Prisma models; Zod validates data before it reaches Prisma.
- **OpenAPI 3.1** (Ch 4) — `zod-to-json-schema` converts Zod schemas to OpenAPI components for documentation.
- **FastAPI / Node.js** (Ch 5) — FastAPI uses Pydantic (Zod's Python counterpart); the Node.js stack uses Zod directly in route validation middleware.
