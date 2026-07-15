---
title: Build a Full-Stack Project from Scratch
subtitle: Task Management SaaS — From Blank Folder to Production
description: The ultimate capstone. Start with an empty directory and build a complete task management SaaS. Scaffold React, build the Node/Express backend, connect PostgreSQL, implement JWT auth, Dockerize everything, deploy to AWS, and set up GitHub Actions.
estimatedTime: "6-8 hours"
difficulty: Advanced
prerequisites:
  - All chapters 1-25 completed
learningObjectives:
  - Initialize a monorepo with Git from scratch
  - Scaffold a React frontend with routing and authentication pages
  - Build a complete REST API with Node.js, Express, and Prisma
  - Implement user registration, login, and JWT-protected routes
  - Write Dockerfiles for frontend, backend, and database services
  - Deploy the full stack to AWS (EC2 + RDS)
  - Configure GitHub Actions for CI/CD on every push
  - Integrate Sentry for production error monitoring
keyConcepts:
  - Full-Stack Project Architecture
  - Monorepo Setup
  - React + Express + PostgreSQL Stack
  - JWT Authentication Flow
  - Docker Multi-Service Deployment
  - AWS EC2 & RDS Deployment
  - Production CI/CD Pipeline
---

# Chapter 26: Build a Full-Stack Project from Scratch

## 26.1 Project Overview

We're building **TaskFlow** — a task management SaaS application. Users can sign up, create projects, add tasks, and track progress. It's like a simplified Trello/Asana.

### Architecture

```
taskflow/
├── frontend/          # React + Vite + TypeScript
├── backend/           # Node.js + Express + TypeScript + Prisma
├── docker-compose.yml # Local development
└── .github/           # CI/CD
```

### Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Frontend | React 18 + Vite + React Router + Tailwind CSS | Modern, fast DX |
| Backend | Node.js + Express + Prisma | Type-safe database access |
| Database | PostgreSQL | Relational, mature, ACID |
| Auth | JWT (jsonwebtoken + bcrypt) | Stateless, simple |
| Containerization | Docker + Docker Compose | Consistent environments |
| Deployment | AWS EC2 + RDS | Production-grade |
| CI/CD | GitHub Actions | Integrated with GitHub |
| Monitoring | Sentry | Error tracking |

## 26.2 Project Setup

### 26.2.1 Initialize the Monorepo

```bash
mkdir taskflow
cd taskflow
git init
echo "node_modules/" > .gitignore
echo ".env" >> .gitignore
```

### 26.2.2 Folder Structure

```bash
mkdir -p frontend/src backend/src
```

## 26.3 Backend — Express API with Prisma

### 26.3.1 Initialize

```bash
cd backend
npm init -y
npm install express cors helmet dotenv jsonwebtoken bcrypt @prisma/client
npm install -D typescript @types/express @types/node @types/jsonwebtoken @types/bcrypt ts-node-dev prisma
npx tsc --init
npx prisma init
```

### 26.3.2 Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  password  String
  projects  Project[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Project {
  id        String   @id @default(uuid())
  name      String
  color     String   @default("#3B82F6")
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  tasks     Task[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Task {
  id          String   @id @default(uuid())
  title       String
  description String?
  completed   Boolean  @default(false)
  priority    String   @default("medium")
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

### 26.3.3 Auth Middleware

```typescript
// backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
```

### 26.3.4 Auth Routes

```typescript
// backend/src/routes/auth.ts
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.post('/register', async (req, res) => {
  const { email, name, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, name, password: hashed },
  });

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  });

  res.status(201).json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  });

  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
});

export default router;
```

### 26.3.5 Project Routes

```typescript
// backend/src/routes/projects.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/', async (req: AuthRequest, res) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.userId },
    include: { tasks: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(projects);
});

router.post('/', async (req: AuthRequest, res) => {
  const { name, color } = req.body;
  const project = await prisma.project.create({
    data: { name, color, userId: req.userId! },
  });
  res.status(201).json(project);
});

router.put('/:id', async (req: AuthRequest, res) => {
  const { name, color } = req.body;
  const project = await prisma.project.updateMany({
    where: { id: req.params.id, userId: req.userId },
    data: { name, color },
  });
  res.json(project);
});

router.delete('/:id', async (req: AuthRequest, res) => {
  await prisma.task.deleteMany({ where: { projectId: req.params.id } });
  await prisma.project.deleteMany({
    where: { id: req.params.id, userId: req.userId },
  });
  res.status(204).send();
});

export default router;
```

### 26.3.6 Main Server Entry

```typescript
// backend/src/index.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import taskRoutes from './routes/tasks';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## 26.4 Frontend — React with Vite

### 26.4.1 Initialize

```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install react-router-dom axios
npm install -D tailwindcss @tailwindcss/vite
```

### 26.4.2 API Client

```typescript
// frontend/src/lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 26.4.3 Auth Context

```typescript
// frontend/src/context/AuthContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../lib/api';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('token')
  );

  useEffect(() => {
    if (token) {
      api.get('/api/auth/me').then((res) => setUser(res.data)).catch(logout);
    }
  }, [token]);

  async function login(email: string, password: string) {
    const res = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  }

  async function register(email: string, name: string, password: string) {
    const res = await api.post('/api/auth/register', { email, name, password });
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext)!;
```

### 26.4.4 Login Page

```tsx
// frontend/src/pages/Login.tsx
import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await login(email, password);
    } catch {
      setError('Invalid email or password');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6">Sign in to TaskFlow</h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded mb-4">{error}</div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Sign In
        </button>

        <p className="mt-4 text-sm text-center text-gray-600">
          Don't have an account? <Link to="/register" className="text-blue-600">Sign up</Link>
        </p>
      </form>
    </div>
  );
}
```

### 26.4.5 Dashboard (Project List)

```tsx
// frontend/src/pages/Dashboard.tsx
import { useState, useEffect } from 'react';
import api from '../lib/api';

interface Project {
  id: string;
  name: string;
  color: string;
  tasks: { id: string; completed: boolean }[];
}

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    api.get('/api/projects').then((res) => setProjects(res.data));
  }, []);

  async function createProject() {
    const res = await api.post('/api/projects', { name: newName });
    setProjects([res.data, ...projects]);
    setShowForm(false);
    setNewName('');
  }

  async function deleteProject(id: string) {
    await api.delete(`/api/projects/${id}`);
    setProjects(projects.filter((p) => p.id !== id));
  }

  const completedCount = (project: Project) =>
    project.tasks.filter((t) => t.completed).length;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Projects</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          New Project
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-4 rounded-lg shadow mb-6 flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Project name"
            className="flex-1 border rounded px-3 py-2"
          />
          <button onClick={createProject} className="bg-green-600 text-white px-4 py-2 rounded">
            Create
          </button>
          <button onClick={() => setShowForm(false)} className="text-gray-500 px-2">
            Cancel
          </button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <div
            key={project.id}
            className="bg-white rounded-lg shadow p-4 border-l-4"
            style={{ borderLeftColor: project.color }}
          >
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-semibold">{project.name}</h2>
              <button
                onClick={() => deleteProject(project.id)}
                className="text-red-400 hover:text-red-600"
              >
                Delete
              </button>
            </div>
            <p className="text-gray-500 text-sm mt-2">
              {completedCount(project)} / {project.tasks.length} tasks completed
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## 26.5 Docker Setup

### 26.5.1 Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma
RUN npm ci --only=production && npx prisma generate
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### 26.5.2 Frontend Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 26.5.3 Docker Compose (Development)

```yaml
# docker-compose.yml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: taskflow
      POSTGRES_DB: taskflow
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://taskflow:taskflow@db:5432/taskflow
      JWT_SECRET: dev-secret-change-in-production
      FRONTEND_URL: http://localhost:5173
    depends_on:
      - db
    volumes:
      - ./backend/src:/app/src

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    environment:
      VITE_API_URL: http://localhost:3000
    depends_on:
      - backend
    volumes:
      - ./frontend/src:/app/src

volumes:
  pgdata:
```

## 26.6 Deployment to AWS

### 26.6.1 RDS (PostgreSQL)

```bash
# Create RDS instance via AWS CLI
aws rds create-db-instance \
  --db-instance-identifier taskflow-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username taskflow_admin \
  --master-user-password <strong-password> \
  --allocated-storage 20 \
  --publicly-accessible \
  --vpc-security-group-ids sg-12345
```

### 26.6.2 EC2 (Application Server)

```bash
# Launch EC2 instance
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t3.small \
  --security-group-ids sg-67890 \
  --key-name my-key-pair \
  --user-data file://setup.sh
```

`user-data` script:

```bash
#!/bin/bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker ubuntu
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 26.6.3 Deploy via GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build and push Docker images
        env:
          DOCKER_USERNAME: ${{ secrets.DOCKER_USERNAME }}
          DOCKER_PASSWORD: ${{ secrets.DOCKER_PASSWORD }}
        run: |
          echo "$DOCKER_PASSWORD" | docker login -u "$DOCKER_USERNAME" --password-stdin
          docker compose -f docker-compose.prod.yml build
          docker compose -f docker-compose.prod.yml push

      - name: Deploy to EC2
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ubuntu
          key: ${{ secrets.EC2_SSH_KEY }}
          script: |
            cd /home/ubuntu/taskflow
            docker compose pull
            docker compose up -d
            docker image prune -f
```

### 26.6.4 Production Docker Compose

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  backend:
    image: ghcr.io/my-org/taskflow-backend:latest
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASS}@${DB_HOST}:5432/taskflow
      JWT_SECRET: ${JWT_SECRET}
      FRONTEND_URL: https://taskflow.com
    restart: unless-stopped

  frontend:
    image: ghcr.io/my-org/taskflow-frontend:latest
    ports:
      - "80:80"
    restart: unless-stopped
```

## 26.7 Production Monitoring with Sentry

### Backend

```typescript
import Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.2,
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### Frontend

```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: 0.2,
});
```

## 26.8 CI Pipeline (Tests)

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test
        ports:
          - 5432:5432

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json

      - run: npm ci
        working-directory: backend

      - run: npx prisma migrate deploy
        working-directory: backend
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test

      - run: npm test
        working-directory: backend
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test
          JWT_SECRET: test-secret
```

## 26.9 What You've Built

You now have a complete, production-ready full-stack application:

- **Authentication** — Users register and log in securely with JWT
- **Projects** — CRUD operations with ownership scoping
- **Tasks** — Nested under projects with priority and completion tracking
- **Dockerized** — Consistent development and production environments
- **Deployed** — Running on AWS with a PostgreSQL database
- **CI/CD** — Automatic tests on every PR, automatic deploy on merge
- **Monitored** — Sentry catches errors in production

This architecture scales from your first 10 users to your first 10,000. When you outgrow it, you'll have the experience to make informed architectural decisions.

---

## Key Takeaways

- A full-stack SaaS app needs four main pieces: frontend, API, database, and infrastructure.
- JWT authentication is stateless — no session storage needed on the server.
- Docker Compose lets you run the complete stack locally with one command.
- AWS RDS provides managed PostgreSQL with automated backups and PITR.
- GitHub Actions automates testing and deployment — push code, and it ships automatically.
- Sentry integration means you'll know about production errors before your users do.
- Start simple, deploy early, and iterate. Perfect is the enemy of shipped.

## Common Pitfalls

- ❌ Not scoping queries to the authenticated user — user A sees user B's projects.
- ❌ Forgetting database migrations in the deploy process — the new code expects columns that don't exist yet.
- ❌ Hardcoding the JWT secret — use a strong, random value from an environment variable.
- ❌ No input validation on the backend — anyone can send any data to your API.
- ❌ Exposing the database port (5432) to the internet — only the application server should connect.
- ❌ Not using HTTPS in production — all tokens and passwords are transmitted in plaintext.
