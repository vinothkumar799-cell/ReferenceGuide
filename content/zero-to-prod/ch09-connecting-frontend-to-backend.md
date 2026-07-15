---
title: Connecting Frontend to Backend
subtitle: Fetch API, Axios, Loading States, and Error Boundaries
description: Bridge the gap between frontend and backend. Make HTTP requests with the Fetch API and Axios, handle loading/error states gracefully, and use React Error Boundaries to catch crashes.
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - Chapters 6-8 completed
  - Basic React confidence
learningObjectives:
  - Make GET and POST requests using the Fetch API
  - Use Axios as a more feature-rich HTTP client
  - Implement loading, empty, and error states in React
  - Create Error Boundaries to catch rendering crashes
  - Manage environment variables for API URLs
keyConcepts:
  - Fetch API
  - Axios HTTP Client
  - Loading / Empty / Error States
  - React Error Boundaries
  - Environment Variables
  - API Base URL Configuration
---

# Chapter 9: Connecting Frontend to Backend

## 9.1 The Telephone Analogy

Your frontend and backend are two people in different rooms. They can't see or hear each other directly. They communicate through a telephone (the HTTP protocol).

- **Lifting the receiver** = Making a request
- **Dialing a number** = Specifying the URL
- **Speaking** = Sending data (POST body)
- **Listening** = Waiting for the response
- **Hanging up** = The request is complete

The Fetch API and Axios are your telephones. They make the connection and handle the conversation.

## 9.2 The Fetch API

`fetch` is built into every modern browser. No installation needed.

**A basic GET request:**

```javascript
async function getUsers() {
  const response = await fetch('https://api.example.com/users');
  const data = await response.json();
  console.log(data);
}
```

**A POST request with JSON body:**

```javascript
async function createUser(user) {
  const response = await fetch('https://api.example.com/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(user),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data;
}
```

**Important:** `fetch` doesn't throw an error for 404 or 500 responses — only for network failures. Always check `response.ok`.

## 9.3 Axios — A Friendlier HTTP Client

Axios is a third-party library that wraps `fetch` with a nicer API. It automatically parses JSON, handles errors, and supports request/response interceptors.

```bash
npm install axios
```

```javascript
import axios from 'axios';

// GET
const { data } = await axios.get('/api/users');

// POST
const { data } = await axios.post('/api/users', { name: 'Alice' });

// With auth header
const { data } = await axios.get('/api/profile', {
  headers: { Authorization: `Bearer ${token}` },
});
```

**Key advantages over fetch:**

| Feature | fetch | Axios |
|---------|-------|-------|
| JSON parsing | Manual (`response.json()`) | Automatic |
| Error handling | Only for network errors | 4xx/5xx throw automatically |
| Request timeout | Manual | Built-in (`timeout: 5000`) |
| Request cancellation | Manual (AbortController) | Built-in (CancelToken) |
| Interceptors | No | Yes (modify requests/responses globally) |

## 9.4 Environment Variables

Your API URL changes between development and production. Never hardcode it.

**In Vite projects** (React):

```javascript
// .env file (in your project root)
VITE_API_URL=http://localhost:3001/api

// In your code
const API_URL = import.meta.env.VITE_API_URL;
```

**In Next.js projects:**

```javascript
// .env.local
NEXT_PUBLIC_API_URL=http://localhost:3001/api

// In your code
const API_URL = process.env.NEXT_PUBLIC_API_URL;
```

**Create an API client module:**

```javascript
// src/lib/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

## 9.5 Handling Loading, Empty, and Error States

Every API call in your UI should handle three states:

```jsx
function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUsers() {
      try {
        setLoading(true);
        setError(null);
        const { data } = await api.get('/users');
        setUsers(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load users');
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  // Loading state
  if (loading) return <Spinner />;

  // Error state
  if (error) return <ErrorMessage message={error} onRetry={fetchUsers} />;

  // Empty state
  if (users.length === 0) return <EmptyState message="No users yet" />;

  // Success state
  return (
    <ul>
      {users.map(user => <li key={user.id}>{user.name}</li>)}
    </ul>
  );
}
```

**A reusable useFetch hook:**

```javascript
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get(url);
      setData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// Usage
function UsersPage() {
  const { data: users, loading, error, refetch } = useFetch('/users');
  // ... handle states
}
```

## 9.6 React Error Boundaries

An Error Boundary catches JavaScript errors in its child component tree and displays a fallback UI instead of crashing the whole page.

**Creating an Error Boundary (class component — hooks don't support this yet):**

```jsx
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo);
    // Send to error tracking service (Sentry, etc.)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <h2>Something went wrong</h2>
          <p>{this.state.error.message}</p>
          <button onClick={() => this.setState({ hasError: false })}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Usage
<ErrorBoundary>
  <UserProfile userId={123} />
</ErrorBoundary>
```

**When to use Error Boundaries:**

- Wrap individual features or routes (not the entire app)
- Use one per major section so one crashed widget doesn't break everything
- Always log the error to an external service

## 9.7 Putting It All Together

A typical API call pattern in a React app:

```jsx
import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function Dashboard() {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  });

  const fetchDashboard = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const { data } = await api.get('/dashboard');
      setState({ data, loading: false, error: null });
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err.response?.data?.message || 'Failed to load dashboard',
      });
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  if (state.loading) return <DashboardSkeleton />;
  if (state.error) return <ErrorAlert message={state.error} onRetry={fetchDashboard} />;
  if (!state.data) return <EmptyState />;

  return <DashboardContent data={state.data} />;
}
```

---

## Key Takeaways

- `fetch` is built-in; Axios provides a friendlier API with automatic features.
- Never hardcode API URLs — use environment variables.
- Every API call needs three states: loading, error, and success.
- Error Boundaries catch React render errors so your whole app doesn't crash.
- Create a reusable API client to centralize configuration (base URL, auth headers, timeout).

## Common Pitfalls

- ❌ Forgetting to check `response.ok` with `fetch` — you'll silently get error data.
- ❌ Not handling the loading state — users see nothing while data loads.
- ❌ Swallowing errors in `try/catch` — always show something to the user.
- ❌ Hardcoding the API URL — it will break when you deploy.
- ❌ Not using a cleanup function in `useEffect` — requests may set state on unmounted components.
