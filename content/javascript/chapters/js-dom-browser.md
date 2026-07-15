---
description: "Make your web pages come alive. Learn to select and modify DOM elements, handle user interactions like clicks and keystrokes, and tap into browser APIs like localStorage, geolocation, and fetch."
estimatedTime: "2 hours"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 5-6 completed"
  - "Basic HTML/CSS comfort"
learningObjectives:
  - "Select DOM elements using querySelector and getElementById"
  - "Modify element content, attributes, and styles"
  - "Attach event listeners and handle user interactions"
  - "Use localStorage, fetch, and other browser APIs"
keyConcepts:
  - "DOM Tree & Nodes"
  - "querySelector & getElementById"
  - "Event Listeners & Propagation"
  - "localStorage & SessionStorage"
  - "Fetch API Basics"
  - "Timers (setTimeout, setInterval)"
---

## The DOM

The Document Object Model (DOM) is JavaScript's interface to HTML. It represents the page as a tree of nodes.

## Selecting Elements

```javascript
// By ID
const header = document.getElementById("header");

// By CSS selector (returns first match)
const button = document.querySelector(".btn-primary");

// By CSS selector (returns all matches)
const buttons = document.querySelectorAll("button");

// By class name
const items = document.getElementsByClassName("item");
```

## Modifying Elements

```javascript
const element = document.querySelector(".my-element");

// Change text
element.textContent = "New text";

// Change HTML
element.innerHTML = "<strong>Bold text</strong>";

// Change attributes
element.setAttribute("data-id", "123");
element.id = "new-id";

// Change styles
element.style.color = "red";
element.style.backgroundColor = "#f0f0f0";

// Add/remove classes
element.classList.add("active");
element.classList.remove("hidden");
element.classList.toggle("visible");
```

## Event Listeners

Respond to user actions:

```javascript
const button = document.querySelector("button");

button.addEventListener("click", (event) => {
  console.log("Button clicked!");
  console.log(event.target);  // The element that was clicked
});
```

Common events: `click`, `submit`, `keydown`, `keyup`, `mouseover`, `mouseout`, `scroll`, `resize`.

## Event Propagation

Events bubble up from the target to the document root:

```javascript
parent.addEventListener("click", () => console.log("Parent"));
child.addEventListener("click", (e) => {
  e.stopPropagation();  // Prevent bubbling
  console.log("Child");
});
```

## localStorage

Persist data across page reloads:

```javascript
// Store
localStorage.setItem("theme", "dark");

// Retrieve
const theme = localStorage.getItem("theme");

// Remove
localStorage.removeItem("theme");

// Clear all
localStorage.clear();
```

## Timers

```javascript
// Run once after delay
const timeout = setTimeout(() => {
  console.log("2 seconds passed");
}, 2000);

// Run repeatedly
const interval = setInterval(() => {
  console.log("Every second");
}, 1000);

// Cancel
clearTimeout(timeout);
clearInterval(interval);
```

## Key Takeaways

- The DOM is a tree of nodes — select and modify them with JS
- Use event listeners for interactivity
- Event bubbling can be stopped with `stopPropagation()`
- localStorage persists strings — use JSON.stringify/parse for objects
- Timers are essential for animations and delayed execution
- The Fetch API enables HTTP requests (covered more in the async chapter)
