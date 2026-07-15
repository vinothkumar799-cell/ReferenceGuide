---
title: Containerization with Docker
subtitle: Dockerfiles, Docker Compose, and Eliminating "It Works on My Machine"
description: Package your application so it runs identically everywhere. Learn what Docker is, write Dockerfiles for your frontend and backend, and use Docker Compose to run your entire stack with one command.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 10-11 completed
  - Backend API running locally
learningObjectives:
  - Explain what Docker is using the shipping container analogy
  - Write a Dockerfile for a Node.js application
  - Use .dockerignore to exclude unnecessary files
  - Orchestrate multi-service apps with Docker Compose
  - Understand the difference between images and containers
keyConcepts:
  - Containers vs. Virtual Machines
  - Dockerfiles & Layers
  - Multi-Stage Builds
  - Docker Compose
  - Image Registries (Docker Hub)
---

# Chapter 22: Containerization with Docker

## 22.1 The Shipping Container Analogy

Before shipping containers, cargo was loaded and unloaded piece by piece. Every port had different equipment, and goods were frequently damaged or lost.

Shipping containers changed everything: a standard box that fits on any ship, truck, or train. Goods are packed once and travel anywhere without repacking.

**Docker** is the shipping container for software. You package your application with everything it needs (Node.js, dependencies, config, environment variables) into a **container image**. That image runs identically on your laptop, your teammate's Windows machine, your CI server, and production.

**Why Docker matters:**

1. **Reproducibility** — "It works on my machine" becomes a thing of the past
2. **Isolation** — Each container has its own filesystem, network, and processes
3. **Consistency** — Same environment in dev, CI, staging, and production
4. **Efficiency** — Lighter than virtual machines (share the host OS kernel)
5. **Scalability** — Run dozens of containers on a single machine

### Containers vs. Virtual Machines

| Aspect | Virtual Machine | Docker Container |
|--------|-----------------|------------------|
| **OS** | Full guest OS per VM | Shares host OS kernel |
| **Size** | GBs | MBs |
| **Boot time** | Minutes | Seconds |
| **Isolation** | Strong (hypervisor) | Process-level |

## 22.2 Images vs. Containers

An **image** is a blueprint. A **container** is a running instance of an image.

```bash
# List images
docker images

# List running containers
docker ps

# List all containers (including stopped)
docker ps -a
```

Think of an image as a class in object-oriented programming, and a container as an instance of that class.

## 22.3 Your First Dockerfile

A `Dockerfile` is a recipe for building an image:

```dockerfile
# Use an official Node.js runtime as the base image
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json first
# (Docker caches layers — this speeds up rebuilds)
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy the rest of the application
COPY . .

# Expose port 3000
EXPOSE 3000

# Define the command to run
CMD ["node", "dist/index.js"]
```

### Build and run:

```bash
# Build the image
docker build -t my-api .

# Run a container
docker run -p 3000:3000 my-api
```

The `-p 3000:3000` maps port 3000 on your machine to port 3000 in the container.

## 22.4 .dockerignore

Exclude unnecessary files to keep images small:

```dockerignore
node_modules
.git
.env
*.md
dist
coverage
.dockerignore
Dockerfile
```

This prevents `node_modules` and other development artifacts from being copied into the image.

## 22.5 Dockerfile Layers

Every instruction in a Dockerfile creates a **layer**. Docker caches layers and only rebuilds layers that changed:

```dockerfile
FROM node:20-alpine        # Layer 1 — cached unless base image changes
WORKDIR /app               # Layer 2 — rarely changes
COPY package*.json ./      # Layer 3 — changes only when deps change
RUN npm ci                 # Layer 4 — cached if package.json unchanged
COPY . .                   # Layer 5 — changes on every code change
CMD ["node", "dist/index.js"]
```

**Optimization tip:** Copy `package.json` and run `npm ci` *before* copying the rest of your code. This means rebuilding only recreates Layer 5 for most code changes — dramatically faster.

## 22.6 Multi-Stage Builds

For compiled languages or frontend apps, use multi-stage builds to keep the final image small:

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
CMD ["node", "dist/index.js"]
```

The final image contains only the production runtime and compiled output — no TypeScript source, no dev dependencies, no build tools.

## 22.7 Docker Compose

Docker Compose lets you define and run multi-container applications with a single command.

Create a `docker-compose.yml`:

```yaml
version: '3.8'

services:
  api:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/myapp
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:3000
    depends_on:
      - api

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: myapp
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  pgdata:
```

### Running with Compose:

```bash
# Start all services
docker compose up

# Start in detached mode
docker compose up -d

# View logs
docker compose logs -f api

# Stop all services
docker compose down

# Stop and delete volumes (wipes database data)
docker compose down -v

# Rebuild images and start
docker compose up --build
```

### Environment variables

Create a `.env` file in the same directory:

```
JWT_SECRET=super-secret-key-change-in-production
```

Docker Compose automatically loads `.env` variables.

## 22.8 Useful Docker Commands

```bash
# Pull an image from Docker Hub
docker pull node:20-alpine

# Run a container interactively (shell access)
docker run -it node:20-alpine sh

# Run a command inside a running container
docker exec -it my-container sh

# View logs of a container
docker logs -f my-container

# Stop a container
docker stop my-container

# Remove a container
docker rm my-container

# Remove an image
docker rmi my-image

# Remove unused images, containers, and networks
docker system prune

# Tag an image for pushing to a registry
docker tag my-api username/my-api:v1

# Push to Docker Hub
docker push username/my-api:v1
```

## 22.9 Development with Docker

For development, use **bind mounts** to reflect code changes instantly:

```yaml
services:
  api:
    build: ./backend
    ports:
      - "3000:3000"
    volumes:
      - ./backend/src:/app/src   # Mount source code
      - /app/node_modules         # Keep container's node_modules
    command: npm run dev          # Use nodemon for hot reload
```

This mounts your local `src` directory into the container. Changes to your code are reflected immediately without rebuilding the image.

### Node_modules Gotcha

On Windows, `node_modules` from the host can conflict with Linux-native dependencies. The pattern above (`- /app/node_modules` — note the leading slash inside the container path) creates an anonymous volume that preserves the container's `node_modules` and prevents the host's from overwriting it.

## 22.10 Container Registries

After building your image, push it to a registry:

```bash
docker tag my-api ghcr.io/my-org/my-api:v1
docker push ghcr.io/my-org/my-api:v1
```

Popular registries:

- **Docker Hub** — Public and private repos
- **GitHub Container Registry (ghcr.io)** — Integrated with GitHub, free for public packages
- **AWS ECR** — Integrated with ECS and EKS
- **Google Container Registry** — Integrated with GKE

---

## Key Takeaways

- Docker packages your app with its entire environment — it runs the same everywhere.
- An image is a blueprint; a container is a running instance.
- Dockerfile layers are cached — order instructions from least to most frequently changing.
- Multi-stage builds produce tiny production images by separating build from runtime.
- Docker Compose orchestrates multi-container apps with a single `docker compose up` command.
- Bind mounts enable hot-reloading during development.

## Common Pitfalls

- ❌ Installing dev dependencies in production images — use multi-stage builds or `npm ci --only=production`.
- ❌ Running as root inside containers — use `USER node` in your Dockerfile.
- ❌ Ignoring `.dockerignore` — `node_modules` copied into the image bloats it unnecessarily.
- ❌ Hardcoding environment variables in Dockerfiles — use Compose `.env` or your CI/CD secrets.
- ❌ Not pinning base image tags — `FROM node:20` changes over time; use `node:20.18.0-alpine` for reproducibility.
- ❌ Mounting the entire project into the container — mount only what's needed for development.
