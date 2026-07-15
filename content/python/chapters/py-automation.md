---
description: "Python shines at automation. Learn to process CSV files, scrape web data with BeautifulSoup, automate file organization, generate reports, and schedule scripts — the practical skills that make Python indispensable."
estimatedTime: "2 hours"
difficulty: "Advanced"
prerequisites:
  - "Chapters 8-11 completed"
  - "Comfortable with files, APIs, and the standard library"
learningObjectives:
  - "Read, filter, and write CSV files with the csv module"
  - "Scrape and parse web pages with requests and BeautifulSoup"
  - "Automate file organization and batch renaming"
  - "Schedule Python scripts to run periodically"
keyConcepts:
  - "CSV File Processing (csv module)"
  - "Web Scraping with BeautifulSoup"
  - "File Automation (os, shutil, glob)"
  - "Running Shell Commands (subprocess)"
  - "Scheduling with cron / Task Scheduler"
  - "Error Logging & Reporting"
---

## Processing CSV Files

Python's `csv` module makes CSV handling straightforward:

```python
import csv

# Reading
with open("data.csv", "r", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(f"{row['name']}: {row['score']}")

# Writing
with open("output.csv", "w", newline="") as f:
    fieldnames = ["name", "score", "grade"]
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerow({"name": "Alice", "score": 85, "grade": "B"})
```

## Web Scraping with BeautifulSoup

```bash
pip install beautifulsoup4
```

```python
import requests
from bs4 import BeautifulSoup

url = "https://example.com/news"
response = requests.get(url)
soup = BeautifulSoup(response.text, "html.parser")

# Find all article headlines
headlines = soup.find_all("h2", class_="headline")
for headline in headlines:
    print(headline.text.strip())

# Find by CSS selector
links = soup.select("div.article a[href]")
for link in links:
    print(link["href"], link.text)
```

### Writing a Scraper Script

```python
import csv
import requests
from bs4 import BeautifulSoup
from time import sleep

def scrape_quotes():
    quotes = []

    for page in range(1, 11):
        url = f"https://quotes.toscrape.com/page/{page}/"
        response = requests.get(url)

        if response.status_code != 200:
            break

        soup = BeautifulSoup(response.text, "html.parser")
        for quote in soup.find_all("div", class_="quote"):
            text = quote.find("span", class_="text").text
            author = quote.find("small", class_="author").text
            quotes.append({"text": text, "author": author})

        sleep(1)  # Be polite — don't hammer the server

    return quotes

# Save to CSV
quotes = scrape_quotes()
with open("quotes.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["text", "author"])
    writer.writeheader()
    writer.writerows(quotes)
```

## File Automation

```python
import os
import shutil
from pathlib import Path

def organize_downloads(directory):
    """Organize files by extension."""
    for file in Path(directory).iterdir():
        if file.is_file():
            ext = file.suffix[1:] or "no_extension"
            target_dir = Path(directory) / ext.upper()
            target_dir.mkdir(exist_ok=True)
            shutil.move(str(file), str(target_dir / file.name))

def batch_rename(directory, prefix="photo_"):
    """Rename all .jpg files with a prefix."""
    for i, file in enumerate(Path(directory).glob("*.jpg"), 1):
        new_name = f"{prefix}{i:03d}{file.suffix}"
        file.rename(file.parent / new_name)
```

## Running Shell Commands

```python
import subprocess

# Run a command and get output
result = subprocess.run(
    ["python", "--version"],
    capture_output=True,
    text=True
)
print(result.stdout)  # "Python 3.12.0"

# Check exit code
if result.returncode == 0:
    print("Command succeeded")
else:
    print(f"Error: {result.stderr}")
```

## Scheduling Scripts

### On macOS/Linux (cron)

```bash
# Run script every day at 9 AM
0 9 * * * /usr/bin/python3 /path/to/script.py

# Run every hour
0 * * * * /usr/bin/python3 /path/to/script.py
```

### On Windows (Task Scheduler)

```powershell
# Create a scheduled task
$action = New-ScheduledTaskAction -Execute "python.exe" -Argument "C:\scripts\backup.py"
$trigger = New-ScheduledTaskTrigger -Daily -At "09:00AM"
Register-ScheduledTask -TaskName "DailyBackup" -Action $action -Trigger $trigger
```

## Error Logging

```python
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    filename="automation.log"
)

def process_files():
    logging.info("Starting file processing")

    try:
        # Your automation code here
        logging.info("Processed 150 files")
    except Exception as e:
        logging.error(f"Failed to process files: {e}")
        raise
```

## Key Takeaways

- Use `csv.DictReader` and `csv.DictWriter` for clean CSV handling
- BeautifulSoup makes web scraping accessible
- Always respect robots.txt and add delays between requests
- `shutil` and `pathlib` simplify file operations
- `subprocess` runs system commands from Python
- Schedule scripts with cron (Linux/macOS) or Task Scheduler (Windows)
- Always log errors in automation scripts
- Test your automation on a small batch before running on everything
