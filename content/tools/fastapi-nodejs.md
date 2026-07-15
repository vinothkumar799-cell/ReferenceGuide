---
title: FastAPI / Node.js
category: Backend
difficulty: Intermediate
---

## What It Is

**FastAPI** is a modern Python web framework for building REST APIs with automatic OpenAPI documentation, Pydantic-based data validation, and async-first design. **Node.js** (typically Express or Fastify) is the JavaScript/TypeScript counterpart. This textbook covers both so you can compare approaches and choose the right stack for your project.

FastAPI stands out for its **auto-generated interactive docs** (Swagger UI + ReDoc), **dependency injection** system, and first-class async support. On the Node.js side, **Fastify** offers similar performance characteristics with a plugin architecture and schema-based serialisation, while **Express** remains the most widely adopted framework for rapid prototyping.

## Why It's Used in This Textbook

- **Chapter 5** (Server-Side Development) builds a full CRUD API — first in FastAPI, then in Node.js with Fastify, to illustrate how the same REST principles apply across languages.
- The textbook emphasises **type safety from frontend to backend**. FastAPI's Pydantic schemas and Node.js's TypeScript-first tooling (tRPC, Zod) both enforce contracts at compile time.
- **Auto-generated documentation** (Ch 4) is a major theme: FastAPI's `/docs` endpoint and Fastify's `@fastify/swagger` plugin both produce OpenAPI 3.1 specs that feed into code-generation pipelines.

## Key Concepts

### REST Endpoints

Both frameworks map HTTP methods and paths to handler functions. The textbook follows RESTful naming conventions: plural nouns for resources, nested routes for sub-resources.

**FastAPI**

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/users")
async def list_users():
    return [{"id": 1, "name": "Alice"}]

@app.post("/users")
async def create_user(name: str):
    return {"id": 2, "name": name}
```

**Node.js (Fastify)**

```ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/users', async () => {
  return [{ id: 1, name: 'Alice' }]
})

app.post<{ Body: { name: string } }>('/users', async (req, reply) => {
  return { id: 2, name: req.body.name }
})
```

### Dependency Injection (FastAPI)

FastAPI's `Depends` system lets you extract common logic (auth, DB sessions, pagination) into reusable callables. Dependencies can themselves depend on other dependencies, forming a clean DAG.

```python
from fastapi import Depends, FastAPI, Header, HTTPException

async def verify_token(authorization: str = Header(...)):
    if authorization != "secret":
        raise HTTPException(status_code=401)
    return authorization

@app.get("/protected")
async def protected_route(token: str = Depends(verify_token)):
    return {"token": token}
```

### Auto-Generated Docs

FastAPI reads your Pydantic models and route signatures to build an OpenAPI 3.1 spec automatically. Visit `/docs` for Swagger UI or `/redoc` for ReDoc.

```python
from pydantic import BaseModel

class UserCreate(BaseModel):
    name: str
    email: str

@app.post("/users", response_model=UserCreate)
async def create_user(user: UserCreate):
    return user  # FastAPI validates request & response
```

In Node.js with Fastify, use `@fastify/swagger`:

```ts
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'

await app.register(swagger, {
  openapi: { info: { title: 'My API', version: '1.0.0' } },
})
await app.register(swaggerUi, { routePrefix: '/docs' })
```

### Middleware

Both frameworks support middleware for cross-cutting concerns: logging, CORS, rate limiting, request ID injection.

**FastAPI**

```python
@app.middleware("http")
async def add_process_time_header(request, call_next):
    start = time.time()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(time.time() - start)
    return response
```

**Node.js (Express)**

```ts
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    res.setHeader('X-Process-Time', String(Date.now() - start))
  })
  next()
})
```

### Background Tasks

FastAPI has a built-in `BackgroundTasks` for operations that should outlive the HTTP response (sending emails, processing images, logging).

```python
from fastapi import BackgroundTasks

def send_welcome_email(email: str):
    ...

@app.post("/users")
async def create_user(user: UserCreate, tasks: BackgroundTasks):
    tasks.add_task(send_welcome_email, user.email)
    return user
```

In Node.js, background jobs are typically delegated to a queue library (Bull, Bee-Queue) or spawned as promises without awaiting.

## Basic Usage Example

A complete CRUD API for a "notes" resource, with in-memory storage, input validation, and Swagger docs.

**FastAPI version**

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Notes API")

class Note(BaseModel):
    id: int | None = None
    title: str
    content: str

notes_db: list[Note] = []
next_id = 1

@app.get("/notes", response_model=list[Note])
async def list_notes():
    return notes_db

@app.post("/notes", response_model=Note, status_code=201)
async def create_note(note: Note):
    global next_id
    note.id = next_id
    next_id += 1
    notes_db.append(note)
    return note

@app.get("/notes/{note_id}", response_model=Note)
async def get_note(note_id: int):
    for n in notes_db:
        if n.id == note_id:
            return n
    raise HTTPException(status_code=404, detail="Note not found")

@app.delete("/notes/{note_id}", status_code=204)
async def delete_note(note_id: int):
    global notes_db
    notes_db = [n for n in notes_db if n.id != note_id]
```

**Node.js (Fastify) version**

```ts
import Fastify from 'fastify'

const app = Fastify({ logger: true })

interface Note {
  id: number
  title: string
  content: string
}

const notes: Note[] = []
let nextId = 1

app.get('/notes', async () => notes)

app.post<{ Body: Omit<Note, 'id'> }>('/notes', async (req, reply) => {
  const note: Note = { id: nextId++, ...req.body }
  notes.push(note)
  reply.code(201)
  return note
})

app.get<{ Params: { id: string } }>('/notes/:id', async (req, reply) => {
  const note = notes.find((n) => n.id === Number(req.params.id))
  if (!note) {
    reply.code(404)
    return { error: 'Not found' }
  }
  return note
})

app.delete<{ Params: { id: string } }>('/notes/:id', async (req, reply) => {
  const idx = notes.findIndex((n) => n.id === Number(req.params.id))
  if (idx === -1) {
    reply.code(404)
    return { error: 'Not found' }
  }
  notes.splice(idx, 1)
  reply.code(204)
})

await app.listen({ port: 3000 })
```

## Related Tools

- **OpenAPI 3.1** (Ch 4) — both FastAPI and Fastify's swagger plugin generate OpenAPI specs from code.
- **Prisma ORM** (Ch 5) — the database layer that the API talks to; Prisma schemas can inform Pydantic models or Zod types.
- **Zod** (Ch 4, 5, 6) — used in the Node.js stack for runtime validation, analogous to Pydantic in FastAPI.
- **React Hook Form** (Ch 6) — the frontend forms that post data to these API endpoints.
