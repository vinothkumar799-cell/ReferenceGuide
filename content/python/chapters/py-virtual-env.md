---
description: "Every Python project needs dependencies. Learn to create isolated virtual environments, install packages with pip, freeze requirements, and manage project dependencies like a professional."
estimatedTime: "1 hour"
difficulty: "Intermediate"
prerequisites:
  - "Chapters 4-5 completed"
  - "Comfortable with the terminal"
learningObjectives:
  - "Create and activate virtual environments with venv"
  - "Install, upgrade, and remove packages with pip"
  - "Generate and share requirements.txt files"
  - "Understand the difference between global and project-level installs"
keyConcepts:
  - "Virtual Environments (venv)"
  - "pip Package Manager"
  - "requirements.txt & pip freeze"
  - "PyPI (Python Package Index)"
  - "Dependency Resolution"
---

## The Problem

Different projects need different versions of packages. Without isolation, you get dependency conflicts:

```
Project A needs requests==2.28.0
Project B needs requests==3.0.0
```

Virtual environments solve this by creating isolated Python environments per project.

## Creating a Virtual Environment

```bash
# Create a virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Activate it (macOS/Linux)
source venv/bin/activate

# Your prompt changes to show (venv)
```

## Installing Packages with pip

```bash
# Once activated, install packages
pip install requests
pip install flask==2.3.0
pip install "pytest>=7.0,<8.0"

# Install multiple at once
pip install requests flask pytest

# Upgrade a package
pip install --upgrade requests

# Uninstall
pip uninstall requests

# List installed packages
pip list
```

## requirements.txt

Share your project's dependencies:

```bash
# Generate requirements.txt
pip freeze > requirements.txt
```

This creates a file listing all installed packages and their versions:

```
flask==2.3.0
requests==2.31.0
pytest==7.4.0
```

Other developers can install them:

```bash
pip install -r requirements.txt
```

## PyPI — The Python Package Index

PyPI (pronounced "pie-P-eye") hosts over 500,000 packages. You can search at [pypi.org](https://pypi.org).

Popular packages include:

- **Web**: Flask, Django, FastAPI
- **Data**: numpy, pandas, matplotlib
- **HTTP**: requests, httpx
- **Testing**: pytest, unittest
- **Scraping**: beautifulsoup4, scrapy

## Best Practices

1. **Always use a virtual environment** — never install project dependencies globally
2. **Add `venv/` to `.gitignore`** — don't commit the environment
3. **Pin versions** in `requirements.txt` for reproducible builds
4. **Separate dev and prod dependencies**:

```bash
# requirements.txt (production)
flask==2.3.0
requests==2.31.0

# requirements-dev.txt (development)
-r requirements.txt
pytest==7.4.0
```

5. **Use `pip list --outdated`** to check for updates

## Key Takeaways

- Virtual environments isolate project dependencies
- `python -m venv venv` creates an environment
- Activate it before installing anything
- `pip freeze > requirements.txt` shares dependencies
- `pip install -r requirements.txt` restores them
- Never install project packages globally
- Add `venv/` to `.gitignore`
- Consider using `pipenv` or `poetry` for more advanced dependency management
