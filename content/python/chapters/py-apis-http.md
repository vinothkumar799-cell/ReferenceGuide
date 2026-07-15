---
description: "Modern applications talk to APIs. Learn to make HTTP requests with the requests library, handle JSON responses, authenticate with API keys and tokens, and handle rate limits and errors gracefully."
estimatedTime: "2 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 5-8 completed"
  - "Modules, JSON, and exception handling"
learningObjectives:
  - "Make GET and POST requests using the requests library"
  - "Parse JSON responses and handle errors"
  - "Authenticate with API keys, Bearer tokens, and Basic Auth"
  - "Handle rate limiting, timeouts, and retries"
keyConcepts:
  - "HTTP Methods (GET, POST, PUT, DELETE)"
  - "requests Library (get, post, headers, params)"
  - "JSON Response Handling"
  - "Authentication Methods"
  - "Error Handling & Timeouts"
  - "Rate Limiting & Retry Strategies"
---

## The requests Library

The most popular Python library for HTTP:

```bash
pip install requests
```

## Making GET Requests

```python
import requests

response = requests.get("https://api.github.com/users/python")

print(response.status_code)   # 200
print(response.headers)        # Response headers
print(response.json())         # Parse JSON body
```

### Query Parameters

```python
# As a dictionary
params = {"q": "python", "sort": "stars", "per_page": 5}
response = requests.get("https://api.github.com/search/repositories", params=params)

print(response.url)
# https://api.github.com/search/repositories?q=python&sort=stars&per_page=5
```

## Making POST Requests

```python
import requests

data = {"title": "New Post", "body": "Hello, API!"}
response = requests.post(
    "https://jsonplaceholder.typicode.com/posts",
    json=data  # Automatically sets Content-Type to application/json
)

print(response.status_code)   # 201 (Created)
print(response.json())        # {"id": 101, "title": "New Post", ...}
```

## Authentication

### API Key in Headers

```python
headers = {"X-API-Key": "your-api-key-here"}
response = requests.get("https://api.example.com/data", headers=headers)
```

### Bearer Token

```python
headers = {"Authorization": "Bearer your-token-here"}
response = requests.get("https://api.example.com/me", headers=headers)
```

### Basic Auth

```python
from requests.auth import HTTPBasicAuth

response = requests.get(
    "https://api.example.com/protected",
    auth=HTTPBasicAuth("username", "password")
)
```

## Error Handling

```python
import requests
from requests.exceptions import Timeout, ConnectionError, HTTPError

try:
    response = requests.get(
        "https://api.example.com/data",
        timeout=10  # Seconds
    )
    response.raise_for_status()  # Raises HTTPError for 4xx/5xx
    data = response.json()

except Timeout:
    print("Request timed out")
except ConnectionError:
    print("Could not connect to server")
except HTTPError as e:
    print(f"HTTP error: {e.response.status_code}")
except ValueError:
    print("Invalid JSON in response")
```

## Timeouts

Always set timeouts:

```python
# Connection timeout + read timeout
response = requests.get("https://api.example.com", timeout=(3, 10))

# Single timeout (applies to both)
response = requests.get("https://api.example.com", timeout=5)
```

## Rate Limiting

Many APIs limit how many requests you can make:

```python
import time
import requests

def fetch_with_retry(url, max_retries=3):
    for attempt in range(max_retries):
        response = requests.get(url)

        if response.status_code == 429:  # Too Many Requests
            retry_after = int(response.headers.get("Retry-After", 1))
            print(f"Rate limited. Waiting {retry_after}s...")
            time.sleep(retry_after)
            continue

        response.raise_for_status()
        return response.json()

    raise Exception("Max retries exceeded")
```

## Key Takeaways

- Use the `requests` library for all HTTP communication
- Always set timeouts to prevent hanging requests
- `response.raise_for_status()` raises errors for bad status codes
- Use `json` parameter in POST requests for automatic serialization
- Handle authentication via headers or the `auth` parameter
- Implement retry logic with exponential backoff for production code
- Respect rate limits (HTTP 429) with appropriate delays
