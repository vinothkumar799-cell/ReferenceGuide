---
title: React Hook Form
category: Frontend
difficulty: Intermediate
---

## What It Is

React Hook Form (RHF) is a performant form library for React that leverages **uncontrolled components** to minimise re-renders. Instead of tracking every keystroke via `useState`, RHF registers inputs directly with the DOM and reads values only when needed (on submit or via watched fields). The result is forms that feel snappy even with dozens of fields.

RHF integrates seamlessly with **schema validation libraries** like Zod, Yup, and Joi. In this textbook we pair RHF with Zod (see Ch 6) because Zod's TypeScript-first API provides automatic type inference, eliminating the need to maintain separate TypeScript interfaces for form data.

## Why It's Used in This Textbook

- **Chapter 6** (Data Handling) builds a multi-step registration wizard. RHF handles field registration, validation rules, error display, and submission with minimal boilerplate.
- **Performance matters** — the textbook's dashboard demo fetches live data; RHF ensures that typing in a search form does not cause the data grid to re-render.
- **Zod integration** is a first-class concern: `zodResolver` maps Zod errors to RHF's `errors` object automatically, so you write validation logic once and get both client-side and server-side safety.

## Key Concepts

### Uncontrolled Components

Most form libraries (Formik, Redux Form) store every field value in React state. RHF instead uses `ref` to let the DOM own the value, and only reads it when you call methods like `handleSubmit` or `getValues`. This eliminates state-driven re-renders.

```tsx
// Uncontrolled – no re-render on keystroke
<input {...register('email')} />
```

### Schema Validation with `zodResolver`

RHF's `resolver` option lets you plug in any validation library. The `@hookform/resolvers` package includes a Zod resolver that converts a Zod schema into RHF's validation format.

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

type FormData = z.infer<typeof schema> // automatic type

function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = (data: FormData) => console.log(data)

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <span>{errors.email.message}</span>}

      <input type="password" {...register('password')} />
      {errors.password && <span>{errors.password.message}</span>}

      <button type="submit">Log In</button>
    </form>
  )
}
```

### Error Handling

RHF collects errors in `formState.errors`, keyed by field name. Each error object contains `type` (rule that failed) and `message` (from the schema). You can display them inline, in a toast, or aggregate them at the top of the form.

```tsx
const { errors } = formState

// Individual field error
errors.email?.message

// Check if any error exists
const hasErrors = Object.keys(errors).length > 0
```

### Form State

`formState` tracks more than errors:

| Property       | Purpose                                   |
|----------------|-------------------------------------------|
| `isDirty`      | `true` after any field changes             |
| `isSubmitting` | `true` while `onSubmit` runs               |
| `isValid`      | `true` when the schema passes              |
| `submitCount`  | Number of times the form was submitted      |
| `touchedFields`| Fields the user has blurred                |

### Custom Inputs and `Controller`

For third-party UI components (react-select, MUI, Ant Design) that do not expose a native `ref`, use the `Controller` wrapper. `Controller` manages the value via RHF's internal state while still avoiding full-form re-renders.

```tsx
import { Controller } from 'react-hook-form'
import Select from 'react-select'

<Controller
  name="role"
  control={control}
  render={({ field }) => (
    <Select
      options={roles}
      value={roles.find((r) => r.value === field.value)}
      onChange={(option) => field.onChange(option?.value)}
    />
  )}
/>
```

## Basic Usage Example

The following is a complete registration form with Zod validation, error display, and a password confirmation field.

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const registrationSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegistrationData = z.infer<typeof registrationSchema>

export default function RegistrationForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<RegistrationData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async (data: RegistrationData) => {
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1500))
    console.log('Registered:', data)
    reset()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>
        Name
        <input {...register('name')} />
        {errors.name && <p role="alert">{errors.name.message}</p>}
      </label>

      <label>
        Email
        <input type="email" {...register('email')} />
        {errors.email && <p role="alert">{errors.email.message}</p>}
      </label>

      <label>
        Password
        <input type="password" {...register('password')} />
        {errors.password && <p role="alert">{errors.password.message}</p>}
      </label>

      <label>
        Confirm Password
        <input type="password" {...register('confirmPassword')} />
        {errors.confirmPassword && (
          <p role="alert">{errors.confirmPassword.message}</p>
        )}
      </label>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting…' : 'Register'}
      </button>
    </form>
  )
}
```

## Related Tools

- **Zod** (Ch 4, 5, 6) — the schema library that powers validation in all RHF forms in this textbook.
- **Prisma ORM** (Ch 5) — the server-side counterpart; Zod schemas often mirror Prisma models to ensure end-to-end type safety.
- **OpenAPI 3.1** (Ch 4) — contract-first API specs; Zod schemas can be converted to OpenAPI components for documentation.
