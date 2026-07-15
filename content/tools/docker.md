---
title: Docker
category: Infrastructure
difficulty: Beginner
---

## What it is

Docker is a platform for developing, shipping, and running applications inside **containers**. A container is a lightweight, standalone, executable package that includes everything needed to run a piece of software — code, runtime, system tools, libraries, and settings. Unlike virtual machines (VMs), containers share the host operating system kernel, so they start in seconds and consume a fraction of the memory.

Docker guarantees **environmental consistency**: if an application runs inside a container on your laptop, it will run identically on a teammate's machine, in CI, and in production. This eliminates the classic "it works on my machine" problem.

## Why it's used in the textbook

Docker is introduced in **Chapter 2** (Dev Environment) and revisited in **Chapter 8** (Deployment). The textbook uses Docker to:

- **Standardize the development environment** — every contributor runs the same Postgres, Redis, and Node.js versions inside containers, regardless of their host OS.
- **Teach multi-stage builds** — producing small, production-ready images by separating build dependencies from the runtime.
- **Orchestrate multi-service applications** — using Docker Compose to spin up the web app, database, cache, and background workers with a single command.
- **Demonstrate image tagging and registry workflows** — pushing images to a container registry for deployment.

Virtually every code example in the textbook assumes Docker is available, and the deployment pipelines in Chapter 8 push Docker images to a cloud registry.

## Key concepts explained simply

### Images & Containers

An **image** is a read-only snapshot of a filesystem that contains your application and all its dependencies. Think of it as a class or a recipe. A **container** is a running instance of an image — each container has its own isolated filesystem, network, and process space.

```bash
# Download (or build) an image
docker pull node:20-alpine

# Run a container from that image
docker run -it node:20-alpine node -e "console.log('Hello from Docker')"
```

Images are built in **layers**. Each line in a Dockerfile creates a new layer. Docker caches layers, so rebuilding after a small change is fast — only the changed layers and everything after them are rebuilt.

### Dockerfile Best Practices

A Dockerfile is a script of instructions for building an image. Best practices include:

- **Use official base images** pinned to a specific version (e.g., `node:20-alpine` not `node:latest`).
- **Combine `RUN` commands** to reduce layers.
- **Copy `package.json` before source code** to leverage Docker's layer cache — dependencies only reinstall when `package.json` changes, not on every code change.
- **Use `.dockerignore`** to exclude `node_modules`, `.git`, and other artifacts from the build context.
- **Run as a non-root user** for security.

```dockerfile
# Bad: every change to src/ reinstalls deps
COPY . .
RUN npm install

# Good: deps cached unless package.json changes
COPY package*.json .
RUN npm install
COPY . .
```

### Multi-Stage Builds

A multi-stage build uses multiple `FROM` statements in a single Dockerfile. The earlier stages contain build tools and dev dependencies (e.g., TypeScript compiler, npm install for devDeps); the final stage copies only the compiled output and production dependencies into a slim image.

This shrinks image size dramatically — often from 1 GB+ to under 200 MB — because the final image contains only what's needed to run the application.

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production runtime
FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json .
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### Docker Compose

Docker Compose lets you define and run multi-container applications from a single YAML file. Instead of starting Postgres, Redis, and your app with three separate `docker run` commands, you write a `compose.yaml` and run `docker compose up`.

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/mydb
      REDIS_URL: redis://cache:6379
    depends_on:
      - db
      - cache

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: pass
    volumes:
      - pgdata:/var/lib/postgresql/data

  cache:
    image: redis:7-alpine

volumes:
  pgdata:
```

All services communicate over an internal Docker network using the service name as the hostname (`db`, `cache`).

### Registry & Tags

A **registry** (like Docker Hub, GitHub Container Registry, or AWS ECR) is a remote storage for Docker images. An image is identified by its name and **tag** (version):

```
registry.example.com/project/app:v1.0.0
```

Common tagging strategies include `latest`, semantic versions (`v1.2.3`), Git commit SHAs, and branch names (`main`, `feature-x`).

```bash
# Build with a tag
docker build -t myapp:v1.0.0 .

# Push to a registry
docker push myapp:v1.0.0

# Pull and run on a server
docker pull myapp:v1.0.0
docker run -d -p 3000:3000 myapp:v1.0.0
```

## Basic usage example with code

### 1. Install Docker

Download Docker Desktop from [docker.com](https://www.docker.com) for Windows/macOS, or use the Docker Engine package for Linux. Verify installation:

```bash
docker --version
docker compose version
```

### 2. Create a simple Node.js app

```javascript
// app.js
const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('Hello from Docker!'));
app.listen(3000);
```

```json
// package.json
{
  "name": "docker-demo",
  "scripts": { "start": "node app.js" },
  "dependencies": { "express": "^4" }
}
```

### 3. Write a multi-stage Dockerfile

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json .
RUN npm ci --only=production
COPY . .

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app .
EXPOSE 3000
CMD ["node", "app.js"]
```

### 4. Build and run the image

```bash
# Build the image
docker build -t docker-demo .

# Run a container from the image
docker run -d -p 3000:3000 --name my-app docker-demo

# Verify
curl http://localhost:3000
# Hello from Docker!
```

### 5. Add a `.dockerignore`

```
node_modules
.git
*.md
.env
```

### 6. Define a multi-service setup with Docker Compose

```yaml
# compose.yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/appdb
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: appdb
    healthcheck:
      test: ["CMD-SHELL", "pg_isready"]
      interval: 5s
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

Start everything:

```bash
docker compose up -d
```

Stop and clean up:

```bash
docker compose down -v
```

### 7. Tag and push to a registry

```bash
# Tag the image
docker tag docker-demo ghcr.io/your-username/docker-demo:v1.0.0

# Login (one time)
docker login ghcr.io

# Push
docker push ghcr.io/your-username/docker-demo:v1.0.0
```

### 8. Useful Docker commands

```bash
docker ps                    # List running containers
docker logs my-app           # View logs
docker exec -it my-app sh    # Open a shell in a running container
docker image ls              # List local images
docker system prune -a       # Clean up unused images/containers
```

## Related tools mentioned in the textbook

- **Docker Compose** — The multi-container orchestration tool used in Chapters 2 and 8 to define the full dev stack (app + Postgres + Redis) in a single YAML file.
- **PostgreSQL Docker Image** — The standard `postgres` image used in all database examples. Covered in Chapter 5.
- **Redis Docker Image** — The standard `redis` image used in Chapters 5, 10, and 11.
- **GitHub Container Registry (GHCR)** — The registry used in Chapter 8's CI/CD pipeline. Images are built in CI and pushed to GHCR for deployment.
- **Kubernetes** — Mentioned in Chapter 11 (Scaling) as a container orchestrator for production. Docker images built with multi-stage Dockerfiles are the units deployed on Kubernetes pods.
