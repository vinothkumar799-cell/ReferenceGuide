---
description: "Write reusable code with Python functions. Learn to define functions, pass arguments (positional, keyword, default, *args, **kwargs), and organize your code into modules and packages that can be imported and shared."
estimatedTime: "1.5 hours"
difficulty: "Beginner"
prerequisites:
  - "Chapter 3 completed"
learningObjectives:
  - "Define functions with def and return values"
  - "Use positional, keyword, default, and variable-length arguments"
  - "Create modules with .py files and import them"
  - "Organize related modules into packages"
keyConcepts:
  - "Function Definition (def, return)"
  - "Arguments: Positional, Keyword, Default"
  - "*args and **kwargs"
  - "Lambda Functions"
  - "Modules & import Statement"
  - "Packages & __init__.py"
---

## Defining Functions

```python
def greet(name):
    """Return a greeting message."""
    return f"Hello, {name}!"

print(greet("Alice"))  # "Hello, Alice!"
```

The docstring ( `"""..."""` ) documents what the function does.

## Arguments

### Positional Arguments

```python
def add(a, b):
    return a + b

add(3, 5)  # 8
```

### Keyword Arguments

```python
def introduce(name, age, city):
    return f"{name} is {age} years old from {city}"

introduce(age=30, city="Paris", name="Alice")
# Order doesn't matter with keyword arguments
```

### Default Arguments

```python
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

greet("Alice")          # "Hello, Alice!"
greet("Bob", "Hi")      # "Hi, Bob!"
```

### Variable-Length Arguments

```python
def sum_all(*args):
    """Accept any number of positional arguments."""
    total = 0
    for num in args:
        total += num
    return total

sum_all(1, 2, 3, 4)  # 10

def create_profile(**kwargs):
    """Accept any number of keyword arguments."""
    for key, value in kwargs.items():
        print(f"{key}: {value}")

create_profile(name="Alice", age=30, city="Paris")
```

## Lambda Functions

Small, anonymous functions:

```python
# Regular function
def double(x):
    return x * 2

# Lambda equivalent
double = lambda x: x * 2

# Used with map/filter
numbers = [1, 2, 3, 4]
doubled = list(map(lambda x: x * 2, numbers))
evens = list(filter(lambda x: x % 2 == 0, numbers))
```

## Modules

A module is any `.py` file:

```python
# utils.py
def multiply(a, b):
    return a * b

PI = 3.14159

# app.py
import utils
print(utils.multiply(3, 4))  # 12
print(utils.PI)               # 3.14159
```

You can also import specific names:

```python
from utils import multiply
print(multiply(3, 4))
```

## Packages

A package is a directory with an `__init__.py` file:

```
project/
├── __init__.py
├── math_ops/
│   ├── __init__.py
│   ├── arithmetic.py
│   └── algebra.py
└── app.py
```

```python
# app.py
from math_ops.arithmetic import add, subtract
```

## Key Takeaways

- Use `def` to define functions, `return` to return values
- Python supports positional, keyword, default, and variable-length arguments
- `*args` collects positional arguments as a tuple
- `**kwargs` collects keyword arguments as a dict
- Lambda functions are for simple one-liners
- Modules are `.py` files, packages are directories with `__init__.py`
- Write docstrings for every public function
