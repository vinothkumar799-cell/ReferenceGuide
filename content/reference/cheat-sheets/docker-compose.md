---
title: Docker Compose
---

## Basic Structure

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    volumes:
      - ./data:/app/data
```

## Common Service Patterns

**Database:**
```yaml
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: myapp
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready"]
```

**Redis:**
```yaml
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

## Networks

```yaml
networks:
  app-net:
    driver: bridge

# services reference by service name
# app can reach postgres at postgres:5432
```

## Volumes

```yaml
volumes:
  pgdata:         # named volume persists across restarts
```

## Profiles

```yaml
services:
  debug:
    profiles: ["dev"]
    # only started with: docker compose --profile dev up
```

## Commands

```bash
docker compose up -d           # Start all services
docker compose down            # Stop and remove containers
docker compose logs -f         # Follow logs
docker compose ps              # List services
docker compose exec <svc> sh   # Shell into running service
```
