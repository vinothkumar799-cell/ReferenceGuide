---
description: "Python makes variables simple. Learn dynamic typing, the fundamental data types — int, float, str, bool — and how to combine them with operators. Discover f-strings for clean string formatting."
estimatedTime: "1 hour"
difficulty: "Beginner"
prerequisites:
  - "Chapter 1 completed"
learningObjectives:
  - "Assign variables and understand dynamic typing"
  - "Work with integers, floats, strings, and booleans"
  - "Use arithmetic, comparison, and logical operators"
  - "Format strings with f-strings and .format()"
keyConcepts:
  - "Dynamic Typing & Type Inference"
  - "int, float, str, bool Types"
  - "Arithmetic & Comparison Operators"
  - "String Methods & f-Strings"
  - "Type Conversion (int(), str(), float())"
  - "None Type"
---

## Variables in Python

Python is dynamically typed — you don't need to declare the type:

```python
name = "Alice"        # str
age = 30              # int
height = 5.8          # float
is_student = False    # bool
```

You can reassign a variable to a different type (but it's rarely a good idea):

```python
data = 42        # int
data = "hello"   # str — Python allows this
```

## Basic Data Types

### Integers

```python
count = 42
negative = -10
large = 1_000_000  # Underscores for readability
```

### Floats

```python
pi = 3.14159
scientific = 1.5e-3  # 0.0015
```

### Strings

```python
single = 'Hello'
double = "World"
multiline = """
This is a
multi-line string
"""
```

### Booleans

```python
is_active = True
is_deleted = False
```

### None

```python
result = None  # Represents the absence of a value
```

## Operators

### Arithmetic

```python
10 + 3    # 13
10 - 3    # 7
10 * 3    # 30
10 / 3    # 3.333... (always returns float)
10 // 3   # 3 (integer division)
10 % 3    # 1 (modulo)
10 ** 3   # 1000 (exponent)
```

### Comparison

```python
5 == 5   # True
5 != 3   # True
5 > 3    # True
5 <= 5   # True
```

### Logical

```python
True and False  # False
True or False   # True
not True        # False
```

## String Formatting with f-Strings

The modern way to format strings:

```python
name = "Alice"
age = 30

print(f"My name is {name} and I am {age} years old.")
# My name is Alice and I am 30 years old.

print(f"In 5 years, I will be {age + 5}.")
# In 5 years, I will be 35.
```

## Type Conversion

```python
int("42")       # 42
str(42)         # "42"
float("3.14")   # 3.14
bool(1)         # True
bool(0)         # False
bool("")        # False (empty string is falsy)
```

## Key Takeaways

- Python uses dynamic typing — the type is inferred from the value
- f-strings are the cleanest way to format strings
- Integer division `//` returns an integer, `/` returns a float
- `None` is Python's null value
- Use `type()` to check the type of any value
- Strings are immutable — operations create new strings
