---
description: "Python's OOP is elegant and practical. Learn to define classes, create instances, use inheritance and composition, and understand the magic methods (__str__, __repr__, __eq__) that make Python objects behave like built-in types."
estimatedTime: "2 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapter 4 completed"
  - "Comfortable with functions and modules"
learningObjectives:
  - "Define classes with __init__, attributes, and methods"
  - "Use inheritance and super() to extend classes"
  - "Implement magic methods for operator overloading"
  - "Understand composition vs. inheritance trade-offs"
keyConcepts:
  - "Class Definition & __init__"
  - "Instance vs. Class Attributes"
  - "Inheritance & super()"
  - "Magic Methods (__str__, __repr__, __eq__)"
  - "@property Decorator"
  - "Composition vs. Inheritance"
---

## Defining a Class

```python
class Dog:
    """A simple Dog class."""

    # Class attribute (shared by all instances)
    species = "Canis familiaris"

    def __init__(self, name, age):
        """Initialize a Dog instance."""
        self.name = name  # Instance attribute
        self.age = age

    def bark(self):
        """Instance method."""
        return f"{self.name} says Woof!"

    def __str__(self):
        """String representation for users."""
        return f"{self.name} ({self.age} years old)"

    def __repr__(self):
        """String representation for developers."""
        return f"Dog('{self.name}', {self.age})"
```

## Creating and Using Instances

```python
buddy = Dog("Buddy", 3)

print(buddy.name)       # "Buddy"
print(buddy.age)        # 3
print(buddy.species)    # "Canis familiaris"
print(buddy.bark())     # "Buddy says Woof!"
print(str(buddy))       # "Buddy (3 years old)"
```

## Inheritance

```python
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        raise NotImplementedError("Subclasses must implement")

class Cat(Animal):
    def speak(self):
        return f"{self.name} says Meow!"

class Dog(Animal):
    def speak(self):
        return f"{self.name} says Woof!"

animals = [Cat("Whiskers"), Dog("Buddy")]
for animal in animals:
    print(animal.speak())
```

### Using super()

Call the parent class's methods:

```python
class Puppy(Dog):
    def __init__(self, name, age, toy):
        super().__init__(name, age)  # Call parent __init__
        self.toy = toy

    def bark(self):
        # Extend parent method
        return f"{super().bark()} (in a tiny voice!)"
```

## Magic Methods

Special methods that start and end with `__`:

```python
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

v1 = Vector(2, 3)
v2 = Vector(4, 5)
v3 = v1 + v2       # __add__
print(v3)           # Vector(6, 8)
print(v1 == Vector(2, 3))  # True (__eq__)
```

## @property Decorator

Control attribute access with getter/setter syntax:

```python
class Temperature:
    def __init__(self, celsius):
        self._celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("Temperature below absolute zero!")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9/5 + 32

temp = Temperature(25)
print(temp.fahrenheit)  # 77.0
temp.celsius = 30       # Uses setter
```

## Composition vs. Inheritance

Prefer composition over inheritance:

```python
# Instead of: class Car(Engine, Wheels, Seats)
# Use composition:

class Engine:
    def start(self):
        return "Engine running"

class Car:
    def __init__(self):
        self.engine = Engine()  # Composition

    def start(self):
        return self.engine.start()
```

## Key Takeaways

- Classes define blueprints for objects
- `__init__` is the constructor, `__str__` and `__repr__` control string representation
- Use `super()` to call parent class methods
- Magic methods enable operator overloading
- `@property` creates computed attributes with getter/setter syntax
- Favor composition over inheritance
- Keep classes focused on a single responsibility
