# QuickStudy Book Finder

QuickStudy Book Finder is a small Python web application that helps students quickly discover books for studying by title or subject. It uses the public [Open Library Search API](https://openlibrary.org/developers/api) and lets users search, filter by minimum publication year, and sort the results.

## Features

- Search for books by **title** or **subject**.
- Filter results by a **minimum publication year**.
- Sort results by:
  - Relevance (default, API order)
  - Title (A–Z)
  - Year (newest first)
  - Year (oldest first)
- Clear error messages when:
  - The external API is unavailable.
  - No books are found for a given query.

## Tech Stack

- **Backend**: Python, Flask, `requests`
- **Frontend**: HTML, CSS, Vanilla JavaScript
- **External API**: Open Library Search API (no API key required)

## Running the App Locally

1. Clone the repository:

   ```bash
   git clone <YOUR_REPO_URL>.git
   cd quickstudy-book-finder
   ```

2. Create and activate a virtual environment (optional but recommended):

   ```bash
   python3 -m venv venv
   source venv/bin/activate   # on macOS / Linux
   # .\venv\Scripts\activate  # on Windows PowerShell
   ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask app:

   ```bash
   python app.py
   ```

5. Open the app in your browser:

   - Go to http://localhost:5500

## External API and Attribution

This project uses the **Open Library Search API**:

- Documentation: https://openlibrary.org/developers/api