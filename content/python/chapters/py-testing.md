---
description: "Write reliable Python code with pytest — the most popular testing framework. Learn to write test functions, use fixtures for setup/teardown, parametrize tests, and adopt a test-driven workflow."
estimatedTime: "1.5 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 6-8 completed"
  - "Comfortable with functions and modules"
learningObjectives:
  - "Set up pytest and write test functions with assert"
  - "Use fixtures for reusable test setup and cleanup"
  - "Parametrize tests to cover multiple cases"
  - "Apply the red-green-refactor TDD cycle"
keyConcepts:
  - "pytest Setup & Configuration"
  - "Test Discovery & Naming Conventions"
  - "assert Statements"
  - "Fixtures (setup, teardown, scope)"
  - "Parametrized Tests"
  - "Test-Driven Development (TDD)"
---

## Why Test?

- Catch regressions before they reach production
- Document how your code should behave
- Refactor with confidence
- Save time compared to manual testing

## Setting Up pytest

```bash
pip install pytest
```

## Writing Your First Test

Create a file named `test_math.py`:

```python
# math.py
def add(a, b):
    return a + b

# test_math.py
from math import add

def test_add_positive():
    assert add(2, 3) == 5

def test_add_negative():
    assert add(-1, -1) == -2

def test_add_zero():
    assert add(5, 0) == 5
```

Run tests:

```bash
pytest
# or with verbose output:
pytest -v
```

## Test Discovery Rules

pytest automatically finds tests following these conventions:

- Files named `test_*.py` or `*_test.py`
- Functions named `test_*`
- Classes named `Test*`

## Assertions

Use plain `assert` — no special assertion methods needed:

```python
def test_strings():
    assert "hello".upper() == "HELLO"
    assert "hello".startswith("h")
    assert "world" in "hello world"

def test_collections():
    assert len([1, 2, 3]) == 3
    assert 2 in [1, 2, 3]
    assert {"key": "value"} == {"key": "value"}
```

## Fixtures

Reusable setup and cleanup:

```python
import pytest

@pytest.fixture
def sample_data():
    """Create sample data for tests."""
    return {"name": "Alice", "age": 30}

def test_name(sample_data):
    assert sample_data["name"] == "Alice"

def test_age(sample_data):
    assert sample_data["age"] == 30
```

### Fixture Scope

```python
@pytest.fixture(scope="module")   # Once per module
@pytest.fixture(scope="session")  # Once per test session
@pytest.fixture(scope="function") # Default — once per test
```

## Parametrized Tests

Test multiple inputs without repetition:

```python
import pytest

@pytest.mark.parametrize("a, b, expected", [
    (2, 3, 5),
    (-1, -1, -2),
    (0, 5, 5),
    (100, 200, 300),
])
def test_add(a, b, expected):
    from math import add
    assert add(a, b) == expected
```

## Test-Driven Development (TDD)

The TDD cycle:

1. **Red** — Write a failing test
2. **Green** — Write the minimum code to make it pass
3. **Refactor** — Improve the code while keeping tests green

```python
# Step 1: Write the test first
def test_divide():
    assert divide(10, 2) == 5
    assert divide(7, 2) == 3.5
    assert divide(0, 5) == 0

# Step 2: Write the implementation
def divide(a, b):
    return a / b

# Step 3: Refactor (if needed)
```

## Key Takeaways

- pytest is simple — just use `assert`
- Test files start with `test_`, test functions start with `test_`
- Fixtures provide reusable setup and cleanup
- Parametrize tests to cover edge cases without duplication
- TDD: red → green → refactor
- Run tests often — ideally on every file save
- Good tests are independent, isolated, and fast
