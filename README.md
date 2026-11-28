# Number Quest — Number Guessing Game

A responsive number guessing game built with Python, Flask, HTML, CSS, JavaScript and SQLite.

## Features
- Random number between 1 and 100
- Higher/lower hints
- Attempt counter and last guess display
- Player name input and restart option
- Recent wins stored in SQLite
- Clear game history
- Responsive modern interface

## Run on Windows / VS Code
1. Extract the ZIP and open the `number_guessing_game` folder in VS Code.
2. Open the VS Code terminal in this folder.
3. Install dependencies: `python -m pip install -r requirements.txt`
4. Start the app: `python app.py`
5. Visit `http://127.0.0.1:5000` in your browser.

The `game.db` database is created automatically.

## Project Structure
- `app.py` — Flask routes, game logic and database operations
- `templates/index.html` — Web page structure
- `static/style.css` — Responsive styling
- `static/script.js` — Frontend interaction
- `requirements.txt` — Python dependencies
