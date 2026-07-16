---
title: HTTP Methods Quick Reference
---

| Method | CRUD | Safe | Idempotent | Body |
|--------|------|------|------------|------|
| `GET` | Read | ✅ | ✅ | ❌ |
| `POST` | Create | ❌ | ❌ | ✅ |
| `PUT` | Replace/Update | ❌ | ✅ | ✅ |
| `PATCH` | Partial Update | ❌ | ❌ | ✅ |
| `DELETE` | Delete | ❌ | ✅ | Optional |
| `HEAD` | Headers only | ✅ | ✅ | ❌ |
| `OPTIONS` | Describe | ✅ | ✅ | ❌ |
