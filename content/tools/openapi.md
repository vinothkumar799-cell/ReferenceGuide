---
title: OpenAPI 3.1
category: Backend
difficulty: Intermediate
---

## What It Is

OpenAPI 3.1 is a **specification for describing HTTP APIs** in a machine-readable format (JSON or YAML). It defines every aspect of an API: available endpoints, expected request parameters, response structures, authentication methods, and even rate-limiting headers.

Version 3.1 introduced full alignment with **JSON Schema** 2020-12, meaning you can use the same schema vocabulary for both OpenAPI components and standalone JSON Schema documents. This unification simplifies tooling: a Zod-to-JSON-Schema converter can now produce schemas that slot directly into an OpenAPI 3.1 document without custom transforms.

OpenAPI specs are the foundation of **contract-first API development**: frontend and backend teams agree on the spec before writing code, and both sides use code generators (or type providers) to stay in sync.

## Why It's Used in This Textbook

- **Chapter 4** (API Contracts) is entirely about designing and documenting APIs. OpenAPI 3.1 is the standard the textbook adopts for spec-first development.
- **Chapter 5** uses OpenAPI specs as the **bridge between frontend and backend**: FastAPI generates them automatically; Node.js uses `@fastify/swagger` for the same purpose.
- **Code generation** is a recurring theme: the textbook shows how to generate TypeScript client libraries, Zod schemas, and server stubs from an OpenAPI spec using tools like `openapi-typescript`, `openapi-zod-client`, and `orval`.

## Key Concepts

### Contract-First Development

Instead of writing code first and generating docs from it (code-first), contract-first starts with the spec:

1. Design the OpenAPI spec in YAML/JSON.
2. Validate it with a linter (Spectral, Redocly CLI).
3. Generate server boilerplate and client SDKs.
4. Implement the business logic against the generated types.

This approach prevents drift between documentation and implementation and enables parallel work across teams.

```yaml
openapi: "3.1.0"
info:
  title: Notes API
  version: "1.0.0"
paths:
  /notes:
    get:
      summary: List all notes
      responses:
        "200":
          description: An array of notes
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Note"
```

### Path Definitions

Each path maps to one or more **operations** (HTTP methods). Operations define parameters, request bodies, and responses.

```yaml
paths:
  /notes/{noteId}:
    get:
      operationId: getNote
      parameters:
        - name: noteId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: A single note
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Note"
        "404":
          description: Note not found
```

### Request / Response Schemas

Schemas live under `components/schemas` and are referenced via `$ref`. OpenAPI 3.1 uses full JSON Schema 2020-12, so you can express complex validations (oneOf, if/then/else, examples, descriptions).

```yaml
components:
  schemas:
    Note:
      type: object
      properties:
        id:
          type: string
          format: uuid
        title:
          type: string
          minLength: 1
          maxLength: 200
        content:
          type: string
        tags:
          type: array
          items:
            type: string
        createdAt:
          type: string
          format: date-time
      required:
        - id
        - title
        - content
    CreateNoteInput:
      type: object
      properties:
        title:
          type: string
          minLength: 1
        content:
          type: string
        tags:
          type: array
          items:
            type: string
      required:
        - title
```

### Code Generation

Once the spec is written, generate typed clients and server stubs:

```bash
# TypeScript client (types + fetch functions)
npx openapi-typescript ./spec.yaml -o ./src/lib/api-types.ts

# Zod schemas from OpenAPI
npx openapi-zod-client ./spec.yaml -o ./src/lib/api-validators.ts

# React hooks with orval
npx orval --input ./spec.yaml --output ./src/api
```

The generated code stays in sync with the spec — if the spec changes, re-run the generator and TypeScript catches any usages that violate the new contract.

### Versioning

API versioning in OpenAPI is handled through the `info.version` field and/or URL prefixes. The textbook recommends URL-based versioning (`/v1/notes`) combined with a changelog in the spec's `info.description`.

```yaml
info:
  version: "2.0.0"
  description: |
    # Changelog

    ## 2.0.0
    - `POST /notes` now requires `tags` array
    - Removed `PATCH /notes/{id}` — use PUT instead

    ## 1.0.0
    - Initial release
```

For major breaking changes, create a separate spec file (e.g. `openapi-v2.yaml`) and serve both versions simultaneously until consumers migrate.

## Basic Usage Example

A complete OpenAPI 3.1 spec for a task management API, including schemas, path parameters, and error responses.

```yaml
openapi: "3.1.0"
info:
  title: Task Manager API
  version: "1.0.0"
  description: A simple API for managing tasks.

servers:
  - url: https://api.example.com/v1

paths:
  /tasks:
    get:
      operationId: listTasks
      summary: Retrieve all tasks
      parameters:
        - name: done
          in: query
          schema:
            type: boolean
      responses:
        "200":
          description: A list of tasks
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Task"
    post:
      operationId: createTask
      summary: Create a new task
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/CreateTaskInput"
      responses:
        "201":
          description: Task created
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Task"
        "422":
          description: Validation error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ValidationError"

  /tasks/{taskId}:
    get:
      operationId: getTask
      summary: Get a single task
      parameters:
        - name: taskId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: The requested task
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Task"
        "404":
          description: Task not found

components:
  schemas:
    Task:
      type: object
      properties:
        id:
          type: string
          format: uuid
        title:
          type: string
          minLength: 1
          maxLength: 200
        done:
          type: boolean
          default: false
        createdAt:
          type: string
          format: date-time
      required:
        - id
        - title
        - done
        - createdAt
    CreateTaskInput:
      type: object
      properties:
        title:
          type: string
          minLength: 1
        done:
          type: boolean
          default: false
      required:
        - title
    ValidationError:
      type: object
      properties:
        message:
          type: string
        errors:
          type: array
          items:
            type: object
            properties:
              path:
                type: string
              message:
                type: string
```

### Validating the Spec

Use Redocly CLI or Spectral to validate your specification:

```bash
npx @redocly/cli lint openapi.yaml
npx spectral lint openapi.yaml
```

### Generating Code from the Spec

```bash
# Install tools
npm install -D openapi-typescript openapi-zod-client

# Generate TypeScript types
npx openapi-typescript openapi.yaml -o src/generated/api.ts

# Generate Zod validators
npx openapi-zod-client openapi.yaml -o src/generated/validators.ts
```

## Related Tools

- **FastAPI / Node.js** (Ch 5) — FastAPI auto-generates OpenAPI specs; Fastify's swagger plugin does the same. Both can export a spec for consumption by code generators.
- **Zod** (Ch 4, 5, 6) — `zod-to-json-schema` converts Zod schemas into JSON Schema for embedding in OpenAPI 3.1 `components/schemas`. Conversely, `openapi-zod-client` generates Zod schemas from an OpenAPI spec.
- **Prisma ORM** (Ch 5) — Prisma models inform the shape of request/response schemas in the OpenAPI spec, ensuring the database layer matches the API contract.
- **React Hook Form** (Ch 6) — form schemas in Zod can be derived from OpenAPI-generated types, keeping frontend validation aligned with the server contract.
