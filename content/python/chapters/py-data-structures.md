---
description: "Python's built-in data structures are powerful and expressive. Master lists, tuples, dictionaries, and sets. Then level up with comprehensions — the Pythonic way to transform data in a single line."
estimatedTime: "1.5 hours"
difficulty: "Beginner"
prerequisites:
  - "Chapter 4 completed"
learningObjectives:
  - "Create and manipulate lists, tuples, dicts, and sets"
  - "Use list, dict, and set comprehensions"
  - "Choose the right data structure for the task"
  - "Understand mutability and when tuples beat lists"
keyConcepts:
  - "Lists & List Methods"
  - "Tuples & Immutability"
  - "Dictionaries & Key-Value Pairs"
  - "Sets & Set Operations"
  - "Comprehensions (list, dict, set)"
  - "Slicing & Indexing"
---

## Lists

Ordered, mutable sequences:

```python
fruits = ["apple", "banana", "cherry"]

# Indexing (zero-based)
print(fruits[0])    # "apple"
print(fruits[-1])   # "cherry" (negative index = from end)

# Slicing
print(fruits[0:2])  # ["apple", "banana"]
print(fruits[::2])  # ["apple", "cherry"] (every other)

# Methods
fruits.append("date")
fruits.insert(1, "blueberry")
fruits.remove("banana")
popped = fruits.pop()  # Removes and returns last item
fruits.sort()
fruits.reverse()
```

## Tuples

Ordered, immutable sequences:

```python
point = (3, 4)

# Access like a list
print(point[0])  # 3

# Cannot modify — this will error:
# point[0] = 5

# Useful for returning multiple values
def get_coordinates():
    return (10, 20)

x, y = get_coordinates()  # Tuple unpacking
```

Use tuples when the data shouldn't change — they're safer and faster.

## Dictionaries

Key-value pairs (mutable):

```python
user = {
    "name": "Alice",
    "age": 30,
    "is_active": True
}

# Access
print(user["name"])      # "Alice"
print(user.get("email", "N/A"))  # "N/A" (safe access)

# Modify
user["age"] = 31
user["email"] = "alice@example.com"

# Delete
del user["is_active"]

# Iteration
for key, value in user.items():
    print(f"{key}: {value}")
```

## Sets

Unordered collections of unique elements:

```python
numbers = {1, 2, 3, 3, 2}  # {1, 2, 3} — duplicates removed

# Set operations
a = {1, 2, 3}
b = {3, 4, 5}

print(a | b)  # Union:     {1, 2, 3, 4, 5}
print(a & b)  # Intersection: {3}
print(a - b)  # Difference: {1, 2}
print(a ^ b)  # Symmetric diff: {1, 2, 4, 5}
```

## Comprehensions

Pythonic one-liners for creating collections:

### List Comprehension

```python
# Traditional
squares = []
for x in range(10):
    squares.append(x ** 2)

# Comprehension
squares = [x ** 2 for x in range(10)]

# With condition
evens = [x for x in range(20) if x % 2 == 0]
```

### Dict Comprehension

```python
square_dict = {x: x ** 2 for x in range(5)}
# {0: 0, 1: 1, 2: 4, 3: 9, 4: 16}
```

### Set Comprehension

```python
unique_lengths = {len(word) for word in ["hello", "world", "hi"]}
# {2, 5}
```

## Choosing a Data Structure

| Use Case | Structure |
|----------|-----------|
| Ordered sequence, will modify | List |
| Fixed sequence, won't modify | Tuple |
| Key-value lookups | Dict |
| Unique elements, set math | Set |

## Key Takeaways

- Lists are for ordered, mutable sequences
- Tuples are for immutable, fixed data
- Dictionaries map keys to values (like a real dictionary)
- Sets store unique elements with fast membership tests
- Comprehensions are more readable than manual loops
- Choose the right data structure — it makes your code simpler
