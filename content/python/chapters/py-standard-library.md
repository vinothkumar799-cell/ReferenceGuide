---
description: "Python ships with an extensive standard library. Learn to work with the file system (os, pathlib), parse command-line arguments (sys, argparse), handle JSON data, use regular expressions, and manipulate dates and times."
estimatedTime: "1.5 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 5-6 completed"
learningObjectives:
  - "Navigate and manipulate the file system with os and pathlib"
  - "Parse command-line arguments with sys.argv and argparse"
  - "Serialize and deserialize JSON data"
  - "Search and extract text using regular expressions"
  - "Work with dates, times, and time deltas"
keyConcepts:
  - "os Module (file ops, paths, env vars)"
  - "sys Module (argv, exit, path)"
  - "json Module (load, dump, dumps, loads)"
  - "re Module (search, match, sub, findall)"
  - "datetime Module (date, time, timedelta)"
  - "pathlib (modern path handling)"
---

## The os Module

```python
import os

# Current working directory
cwd = os.getcwd()

# List files in a directory
files = os.listdir(".")

# Create a directory
os.mkdir("new_folder")

# Environment variables
home = os.environ.get("HOME")

# Join paths (cross-platform)
path = os.path.join("folder", "subfolder", "file.txt")
```

## The sys Module

```python
import sys

# Command-line arguments
script_name = sys.argv[0]
first_arg = sys.argv[1] if len(sys.argv) > 1 else None

# Exit with status code
sys.exit(0)   # Success
sys.exit(1)   # Error

# Python version
print(sys.version)

# Module search paths
print(sys.path)
```

## JSON Handling

```python
import json

# Python to JSON string
data = {"name": "Alice", "scores": [85, 92, 78]}
json_string = json.dumps(data, indent=2)

# JSON string to Python
parsed = json.loads(json_string)
print(parsed["name"])  # "Alice"

# Read JSON from file
with open("data.json") as f:
    data = json.load(f)

# Write JSON to file
with open("output.json", "w") as f:
    json.dump(data, f, indent=2)
```

## Regular Expressions

```python
import re

text = "Contact us at support@example.com or sales@example.com"

# Search (first match)
match = re.search(r"\w+@\w+\.\w+", text)
if match:
    print(match.group())  # "support@example.com"

# Find all matches
emails = re.findall(r"\w+@\w+\.\w+", text)
print(emails)  # ['support@example.com', 'sales@example.com']

# Substitute
clean = re.sub(r"\w+@\w+\.\w+", "[EMAIL]", text)
print(clean)  # "Contact us at [EMAIL] or [EMAIL]"
```

### Common Regex Patterns

```python
\d    # Digit
\w    # Word character (letter, digit, underscore)
\s    # Whitespace
.     # Any character except newline
*     # Zero or more
+     # One or more
?     # Optional (zero or one)
^     # Start of string
$     # End of string
```

## The datetime Module

```python
from datetime import date, time, datetime, timedelta

# Current date and time
now = datetime.now()
today = date.today()

# Create specific dates
birthday = date(2024, 12, 25)
meeting = datetime(2024, 9, 15, 14, 30)

# Formatting
print(now.strftime("%Y-%m-%d %H:%M"))   # "2024-09-15 14:30"
print(now.strftime("%A, %B %d"))         # "Sunday, September 15"

# Parsing
parsed = datetime.strptime("2024-09-15", "%Y-%m-%d")

# Time deltas (arithmetic)
yesterday = now - timedelta(days=1)
next_week = now + timedelta(weeks=1)
diff = next_week - now
print(diff.days)  # 7
```

## pathlib (Modern Paths)

The modern, object-oriented way to handle paths:

```python
from pathlib import Path

# Create a path
data_dir = Path("data")
config_path = data_dir / "config.json"  # Uses / operator!

# Check existence
config_path.exists()
config_path.is_file()
config_path.is_dir()

# Read and write
content = config_path.read_text()
config_path.write_text('{"theme": "dark"}')

# Iterate directory
for py_file in Path("src").glob("**/*.py"):
    print(py_file)
```

## Key Takeaways

- `os` and `pathlib` handle file system operations
- `sys.argv` gives command-line arguments
- `json` module serializes Python objects to/from JSON
- Regular expressions (`re`) are powerful for text processing
- `datetime` handles dates, times, and arithmetic
- Prefer `pathlib` over `os.path` for cleaner code
- The standard library is vast — check before installing a third-party package
