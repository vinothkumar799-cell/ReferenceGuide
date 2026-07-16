---
number: B
title: HTTP Status Codes & Methods
---

## Common HTTP Methods

| Method | Purpose | Idempotent | Safe | Body |
|--------|---------|------------|------|------|
| `GET` | Retrieve a resource | Yes | Yes | No |
| `POST` | Create a resource | No | No | Yes |
| `PUT` | Replace a resource entirely | Yes | No | Yes |
| `PATCH` | Partially update a resource | No | No | Yes |
| `DELETE` | Remove a resource | Yes | No | Optional |
| `HEAD` | Get response headers only | Yes | Yes | No |
| `OPTIONS` | Describe available methods | Yes | Yes | No |

## 1xx — Informational

| Code | Name | Meaning |
|------|------|---------|
| 100 | Continue | Client should continue sending request body |
| 101 | Switching Protocols | Upgrading to WebSocket |

## 2xx — Success

| Code | Name | Meaning |
|------|------|---------|
| 200 | OK | Request succeeded (default for GET, PUT, PATCH) |
| 201 | Created | Resource created successfully (POST) |
| 202 | Accepted | Request accepted for processing (async) |
| 204 | No Content | Request succeeded, no response body (DELETE) |

## 3xx — Redirection

| Code | Name | Meaning |
|------|------|---------|
| 301 | Moved Permanently | Resource has a new permanent URL |
| 302 | Found | Temporary redirect |
| 304 | Not Modified | Use cached version (conditional GET) |
| 307 | Temporary Redirect | Same method, temporary redirect |
| 308 | Permanent Redirect | Same method, permanent redirect |

## 4xx — Client Error

| Code | Name | Meaning |
|------|------|---------|
| 400 | Bad Request | Malformed request syntax |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Authenticated but not permitted |
| 404 | Not Found | Resource does not exist |
| 405 | Method Not Allowed | HTTP method not supported for this endpoint |
| 409 | Conflict | Resource state conflict (e.g., duplicate) |
| 422 | Unprocessable Entity | Validation failure |
| 429 | Too Many Requests | Rate limit exceeded |

## 5xx — Server Error

| Code | Name | Meaning |
|------|------|---------|
| 500 | Internal Server Error | Generic server failure |
| 502 | Bad Gateway | Upstream server returned invalid response |
| 503 | Service Unavailable | Server temporarily overloaded or down |
| 504 | Gateway Timeout | Upstream server did not respond in time |

## Best Practices

- Use **201** for successful POST requests (with `Location` header).
- Use **204** for successful DELETE requests (no body).
- Return **401** when no valid authentication is provided.
- Return **403** when authentication is valid but insufficient.
- Return **422** for validation errors with error details in the body.
- Never expose internal stack traces in 5xx error responses.
