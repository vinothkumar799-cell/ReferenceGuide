---
description: "Real programs read and write files. Learn to open, read, write, and append files safely. Handle errors with try/except/else/finally, and use the with statement for guaranteed resource cleanup."
estimatedTime: "1.5 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 4-5 completed"
learningObjectives:
  - "Read and write text and binary files using open()"
  - "Use try/except blocks to handle exceptions gracefully"
  - "Create and use context managers with the with statement"
  - "Raise custom exceptions for domain-specific errors"
keyConcepts:
  - "File Modes (r, w, a, rb, wb)"
  - "Reading & Writing Files"
  - "try / except / else / finally"
  - "Exception Hierarchy"
  - "Custom Exceptions"
  - "Context Managers & the with Statement"
---

## Reading Files

The safest way to read files:

```python
# Read entire file
with open("data.txt", "r") as file:
    content = file.read()

# Read line by line
with open("data.txt", "r") as file:
    for line in file:
        print(line.strip())  # strip removes newline

# Read all lines into a list
with open("data.txt", "r") as file:
    lines = file.readlines()
```

## Writing Files

```python
# Write (overwrites existing content)
with open("output.txt", "w") as file:
    file.write("Hello, file!\n")
    file.write("Second line\n")

# Append to existing file
with open("log.txt", "a") as file:
    file.write("New log entry\n")
```

## File Modes

| Mode | Description |
|------|-------------|
| `"r"` | Read (default) |
| `"w"` | Write (overwrites) |
| `"a"` | Append |
| `"rb"` | Read binary |
| `"wb"` | Write binary |

## Exception Handling

```python
try:
    with open("config.json", "r") as f:
        data = json.load(f)
except FileNotFoundError:
    print("Config file not found. Using defaults.")
    data = {"theme": "dark"}
except json.JSONDecodeError:
    print("Invalid JSON in config file.")
    data = {}
except Exception as e:
    print(f"Unexpected error: {e}")
else:
    print("Config loaded successfully.")
finally:
    print("Cleanup — this always runs.")
```

## The Exception Hierarchy

```
BaseException
├── SystemExit
├── KeyboardInterrupt
└── Exception
    ├── ValueError
    ├── TypeError
    ├── FileNotFoundError
    ├── ZeroDivisionError
    └── ...
```

Always catch specific exceptions, never bare `except:`.

## Custom Exceptions

```python
class InsufficientFundsError(Exception):
    """Raised when an account has insufficient funds."""
    pass

class BankAccount:
    def __init__(self, balance=0):
        self.balance = balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise InsufficientFundsError(
                f"Need {amount}, have {self.balance}"
            )
        self.balance -= amount
```

## Context Managers

The `with` statement automatically closes resources:

```python
# Without context manager
file = open("data.txt")
try:
    content = file.read()
finally:
    file.close()

# With context manager (much cleaner)
with open("data.txt") as file:
    content = file.read()
# File is automatically closed
```

You can create your own context managers:

```python
class ManagedFile:
    def __enter__(self):
        print("Opening file...")
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        print("Closing file...")
        # Return False to propagate exceptions (default)
        return False
```

## Key Takeaways

- Always use `with` for file operations — it handles cleanup
- Use `"w"` for writing, `"a"` for appending, `"r"` for reading
- Catch specific exceptions, not bare `except:`
- Create custom exceptions for domain-specific errors
- The `else` block runs if no exception occurred
- The `finally` block always runs (cleanup)
- The exception hierarchy lets you catch at the right level of specificity
