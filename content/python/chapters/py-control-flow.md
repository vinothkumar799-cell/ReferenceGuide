---
description: "Control the flow of your Python programs. Write clean conditional chains with if/elif/else, iterate over sequences with for loops, and use while loops for indefinite iteration — all the Pythonic way."
estimatedTime: "1 hour"
difficulty: "Beginner"
prerequisites:
  - "Chapter 2 completed"
learningObjectives:
  - "Write conditionals with if, elif, and else"
  - "Use for loops to iterate over sequences"
  - "Use while loops for condition-based repetition"
  - "Apply range(), enumerate(), and zip() for smarter loops"
keyConcepts:
  - "if / elif / else"
  - "for Loops & Iteration"
  - "while Loops"
  - "range(), enumerate(), zip()"
  - "break, continue, pass"
  - "Loop else Clause"
---

## Conditionals

```python
age = 18

if age >= 18:
    print("You can vote")
elif age >= 16:
    print("You can drive")
else:
    print("Too young")
```

Notice the colons (`:`) and indentation — no curly braces or parentheses needed.

## Truthiness in Python

Values that are considered `False`:

```python
False
0, 0.0
"" (empty string)
[] (empty list)
{} (empty dict)
None
```

Everything else is `True`.

## For Loops

Iterate over any iterable:

```python
# Over a list
fruits = ["apple", "banana", "cherry"]
for fruit in fruits:
    print(fruit)

# Over a string
for char in "hello":
    print(char)
```

## Range, Enumerate, Zip

### Range

```python
for i in range(5):        # 0, 1, 2, 3, 4
    print(i)

for i in range(2, 6):     # 2, 3, 4, 5
    print(i)

for i in range(0, 10, 2): # 0, 2, 4, 6, 8
    print(i)
```

### Enumerate

Get index and value together:

```python
fruits = ["apple", "banana", "cherry"]
for index, fruit in enumerate(fruits):
    print(f"{index}: {fruit}")
# 0: apple
# 1: banana
# 2: cherry
```

### Zip

Iterate over multiple sequences in parallel:

```python
names = ["Alice", "Bob", "Charlie"]
scores = [85, 92, 78]

for name, score in zip(names, scores):
    print(f"{name}: {score}")
# Alice: 85
# Bob: 92
# Charlie: 78
```

## While Loops

```python
count = 0
while count < 5:
    print(count)
    count += 1
```

## Break and Continue

```python
for i in range(10):
    if i == 3:
        continue    # Skip 3
    if i == 7:
        break       # Stop at 7
    print(i)        # 0, 1, 2, 4, 5, 6
```

## Loop Else Clause

The `else` block runs when the loop finishes normally (not via `break`):

```python
for n in range(2, 10):
    for x in range(2, n):
        if n % x == 0:
            print(f"{n} = {x} * {n // x}")
            break
    else:
        print(f"{n} is prime")
```

## Key Takeaways

- Use colons and indentation — no braces needed
- `range()` is your tool for numeric loops
- `enumerate()` gives you index and value
- `zip()` iterates multiple sequences in parallel
- `break` exits the loop, `continue` skips to the next iteration
- The `else` clause on loops runs only if no `break` occurred
