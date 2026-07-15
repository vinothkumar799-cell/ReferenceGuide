---
title: Mermaid
category: AI Tools
difficulty: Intermediate
---

## What It Is

Mermaid is a JavaScript-based diagramming tool that lets you create diagrams using plain text (markdown-like syntax) instead of dragging shapes around a canvas. It supports flowcharts, sequence diagrams, entity-relationship diagrams (ERDs), class diagrams, Gantt charts, pie charts, and more. Instead of saving `.png` or `.drawio` files, you write code like `graph TD; A-->B;` and Mermaid renders it as a visual diagram.

This approach is called **diagram-as-code** — diagrams are text, version-controllable, reviewable in pull requests, and editable with any text editor or AI tool.

## Why It's Used in This Textbook

| Reason | Detail |
|--------|--------|
| **Version control** | Text-based diagrams get proper diffs in pull requests |
| **AI-friendly** | LLMs can generate and edit Mermaid syntax easily |
| **Native markdown** | Renders inline in GitHub markdown and many documentation tools |
| **Low friction** | No need for dedicated diagramming software |
| **C4 support** | Can model software architecture at multiple levels of detail |

## Key Concepts

### Flowcharts

Flowcharts show processes, algorithms, or workflow steps. They are the most common diagram type.

```
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Ship it]
    B -->|No| D[Debug]
    D --> B
```

```mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Ship it]
    B -->|No| D[Debug]
    D --> B
```

**Node shapes:**

| Syntax | Shape | Example |
|--------|-------|---------|
| `A[Text]` | Rectangle | `A[Process step]` |
| `A(Text)` | Rounded rectangle | `A(Start/End)` |
| `A{Text}` | Diamond (decision) | `A{Yes or No?}` |
| `A>Text]` | Asymmetric | `A>Output]` |
| `A[(Text)]` | Cylinder (database) | `A[(Users DB)]` |

**Edge styles:**

| Syntax | Style |
|--------|-------|
| `A-->B` | Arrow |
| `A---B` | Line (no arrow) |
| `A--text---B` | Line with label |
| `A--text-->B` | Arrow with label |
| `A-.->B` | Dotted arrow |
| `A==>B` | Thick arrow |
| `A-->|multi-line|B` | Multi-word label |

### Sequence Diagrams

Sequence diagrams show interactions between actors, systems, or components over time. They are essential for documenting API calls, authentication flows, and event-driven architectures.

```
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant DB

    User->>Frontend: Click "Login"
    Frontend->>API: POST /auth/login
    API->>DB: SELECT * FROM users
    DB-->>API: user record
    API-->>Frontend: { token: "..." }
    Frontend-->>User: Redirect to dashboard
```

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant DB

    User->>Frontend: Click "Login"
    Frontend->>API: POST /auth/login
    API->>DB: SELECT * FROM users
    DB-->>API: user record
    API-->>Frontend: { token: "..." }
    Frontend-->>User: Redirect to dashboard
```

**Key syntax elements:**

| Element | Syntax | Purpose |
|---------|--------|---------|
| Participant | `participant Name` | Declares an actor |
| Solid arrow | `->>` | Synchronous call |
| Dotted arrow | `-->>` | Async response or callback |
| Note | `Note over A,B: text` | Annotation across participants |
| Activation | `activate A`, `deactivate A` | Shows when a participant is active |
| Loop | `loop condition` / `end` | Repeated interaction |
| Alt | `alt condition` / `else` / `end` | Conditional branches |

### ER Diagrams

Entity-Relationship Diagrams (ERDs) model database schema. They show tables, columns, and relationships.

```
erDiagram
    User ||--o{ Order : places
    Order ||--|{ OrderItem : contains
    Product ||--o{ OrderItem : includes
    User {
        int id PK
        string name
        string email
    }
    Order {
        int id PK
        int user_id FK
        datetime created_at
    }
```

```mermaid
erDiagram
    User ||--o{ Order : places
    Order ||--|{ OrderItem : contains
    Product ||--o{ OrderItem : includes
    User {
        int id PK
        string name
        string email
    }
    Order {
        int id PK
        int user_id FK
        datetime created_at
    }
```

**Relationship cardinality:**

| Notation | Meaning | Example |
|----------|---------|---------|
| `||--||` | One-to-one | A user has one profile |
| `||--o{` | One-to-many | A user can place many orders |
| `}|--o{` | Many-to-many | Students enroll in many courses |

### C4 Model for Architecture

The C4 model describes software architecture at four levels: **Context**, **Container**, **Component**, and **Code**. Mermaid can represent the first three levels.

**Level 1 — Context Diagram** (system boundary):

```
graph TB
    User([User])
    System[<b>E-Commerce App</b>]
    Payment[Payment Gateway]
    Email[Email Service]

    User --> System
    System --> Payment
    System --> Email
```

```mermaid
graph TB
    User([User])
    System[<b>E-Commerce App</b>]
    Payment[Payment Gateway]
    Email[Email Service]

    User --> System
    System --> Payment
    System --> Email
```

**Level 2 — Container Diagram** (high-level tech components):

```
graph TB
    subgraph Frontend
        NextApp[Next.js App]
    end
    subgraph Backend
        API[Node.js API]
    end
    subgraph Storage
        PG[(PostgreSQL)]
        Redis[(Redis Cache)]
    end

    NextApp --> API
    API --> PG
    API --> Redis
```

```mermaid
graph TB
    subgraph Frontend
        NextApp[Next.js App]
    end
    subgraph Backend
        API[Node.js API]
    end
    subgraph Storage
        PG[(PostgreSQL)]
        Redis[(Redis Cache)]
    end

    NextApp --> API
    API --> PG
    API --> Redis
```

### GitHub Integration (Mermaid in Markdown)

GitHub natively renders Mermaid diagrams inside Markdown files. Use a fenced code block with `mermaid` as the language.

````markdown
## System Architecture

```mermaid
graph LR
    Client[Browser] --> CDN[CDN]
    CDN --> App[Next.js]
    App --> API[API Gateway]
    API --> Auth[Auth Service]
    API --> Product[Product Service]
    Product --> DB[(Database)]
```

This diagram shows the request flow from browser to database.
````

When rendered on GitHub, the diagram appears as an SVG image. Mermaid code blocks also work in GitHub Issues, Pull Requests, Discussions, and Wikis.

**VS Code preview:** Install the "Markdown Preview Mermaid" extension (`bierner.markdown-preview-mermaid`) to preview diagrams while editing.

## Basic Usage Example

### Generate a Sequence Diagram for an API Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Auth
    participant DB

    Note over Client,DB: User Registration Flow

    Client->>API: POST /register
    API->>Auth: Hash password
    Auth-->>API: bcrypt hash
    API->>DB: INSERT INTO users
    DB-->>API: user_id
    API-->>Client: 201 Created

    alt Duplicate email
        API-->>Client: 409 Conflict
    else Validation failure
        API-->>Client: 422 Unprocessable
    end
```

### Generate a C4 Component Diagram for a Microservice

```mermaid
graph TB
    subgraph "API Gateway (Node.js)"
        Router[Express Router]
        Middleware[Auth Middleware]
    end
    subgraph "Services"
        UserSvc[User Service]
        OrderSvc[Order Service]
    end
    subgraph "Data Stores"
        UsersDB[(Users DB)]
        OrdersDB[(Orders DB)]
        Cache[(Redis)]
    end

    Router --> Middleware
    Middleware --> UserSvc
    Middleware --> OrderSvc
    UserSvc --> UsersDB
    OrderSvc --> OrdersDB
    UserSvc --> Cache
    OrderSvc --> Cache
```

### Generate an ERD for a Blog Schema

```mermaid
erDiagram
    Author ||--o{ Post : writes
    Post ||--o{ Comment : has
    Post ||--o{ Tag : tagged_with
    Author {
        int id PK
        string name
        string email
        string bio
    }
    Post {
        int id PK
        string title
        string body
        datetime published_at
        int author_id FK
    }
    Comment {
        int id PK
        string author_name
        string body
        datetime created_at
        int post_id FK
    }
    Tag {
        int id PK
        string name
    }
```

## Related Tools

- **VS Code** — Edit Mermaid files with live preview using the Mermaid Preview extension
- **Git** — Version control for diagram-as-code; meaningful diffs on every diagram change
- **GitHub** — Native Mermaid rendering in markdown files, issues, and PRs
- **Claude / GPT-4** — Can generate Mermaid syntax from a natural language description of the diagram you need
- **draw.io / diagrams.net** — Traditional drag-and-drop diagramming tool (the alternative to diagram-as-code)
