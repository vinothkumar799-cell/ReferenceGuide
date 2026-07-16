---
title: Dockerfile Quick Reference
---

| Directive | Purpose | Example |
|-----------|---------|---------|
| `FROM` | Base image | `FROM node:20-alpine` |
| `WORKDIR` | Working directory | `WORKDIR /app` |
| `COPY` | Copy files | `COPY package*.json ./` |
| `RUN` | Execute command | `RUN npm ci --only=production` |
| `EXPOSE` | Document port | `EXPOSE 3000` |
| `CMD` | Default command | `CMD ["node", "server.js"]` |
| `ENV` | Environment variable | `ENV NODE_ENV=production` |
| `ARG` | Build-time variable | `ARG APP_VERSION` |
| `LABEL` | Metadata | `LABEL maintainer="dev@example.com"` |
| `HEALTHCHECK` | Health check | `HEALTHCHECK CMD curl -f http://localhost/` |
