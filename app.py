from flask import Flask, render_template, request, jsonify, session
import random, sqlite3
from pathlib import Path

app = Flask(__name__)
app.secret_key = "change-this-demo-secret-key"
DB = Path(__file__).with_name("game.db")

def init_db():
    with sqlite3.connect(DB) as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS game_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_name TEXT NOT NULL,
            attempts INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )""")

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/new-game", methods=["POST"])
def new_game():
    data = request.get_json(silent=True) or {}
    session["secret"] = random.randint(1, 100)
    session["attempts"] = 0
    session["player"] = (data.get("name") or "Player").strip()[:30] or "Player"
    return jsonify(message=f"Game started, {session['player']}! Guess a number between 1 and 100.")

@app.route("/guess", methods=["POST"])
def guess():
    if "secret" not in session:
        return jsonify(error="Please start a new game first."), 400
    data = request.get_json(silent=True) or {}
    try:
        number = int(data.get("number"))
    except (TypeError, ValueError):
        return jsonify(error="Enter a valid whole number."), 400
    if not 1 <= number <= 100:
        return jsonify(error="Enter a number from 1 to 100."), 400

    session["attempts"] += 1
    secret = session["secret"]
    if number < secret:
        return jsonify(status="low", attempts=session["attempts"], message="Too low! Try a higher number.")
    if number > secret:
        return jsonify(status="high", attempts=session["attempts"], message="Too high! Try a lower number.")

    with sqlite3.connect(DB) as conn:
        conn.execute("INSERT INTO game_history (player_name, attempts) VALUES (?, ?)",
                     (session.get("player", "Player"), session["attempts"]))
    attempts = session["attempts"]
    session.pop("secret", None)
    return jsonify(status="won", attempts=attempts, message=f"Correct! You guessed it in {attempts} attempts.")

@app.route("/history")
def history():
    with sqlite3.connect(DB) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT player_name, attempts, created_at FROM game_history ORDER BY id DESC LIMIT 10").fetchall()
    return jsonify([dict(row) for row in rows])

@app.route("/history/clear", methods=["POST"])
def clear_history():
    with sqlite3.connect(DB) as conn:
        conn.execute("DELETE FROM game_history")
    return jsonify(message="History cleared.")

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
