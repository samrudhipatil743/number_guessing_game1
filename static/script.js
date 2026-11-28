let attempts = 0;
let active = false;
const startBtn = document.getElementById("start-btn");
const guessBtn = document.getElementById("guess-btn");
const guessInput = document.getElementById("guess-input");
const feedback = document.getElementById("feedback");

function message(text, type="") {
    feedback.textContent = text;
    feedback.className = "feedback" + (type ? " " + type : "");
}

async function startGame() {
    const name = document.getElementById("player-name").value.trim() || "Player";
    const response = await fetch("/new-game", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name})
    });
    const data = await response.json();
    attempts = 0;
    active = true;
    document.getElementById("attempts").textContent = "0";
    document.getElementById("last-guess").textContent = "—";
    guessInput.value = "";
    guessInput.disabled = false;
    guessBtn.disabled = false;
    guessInput.focus();
    startBtn.textContent = "Restart game ↗";
    message(data.message);
}

async function submitGuess() {
    if (!active) return;
    const value = guessInput.value;
    if (value === "" || !Number.isInteger(Number(value)) || Number(value)<1 || Number(value)>100) {
        message("Enter a whole number from 1 to 100.", "error");
        return;
    }
    const number = Number(value);
    const response = await fetch("/guess", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({number})
    });
    const data = await response.json();
    if (!response.ok) { message(data.error, "error"); return; }

    attempts = data.attempts;
    document.getElementById("attempts").textContent = attempts;
    document.getElementById("last-guess").textContent = number;
    message(data.message, data.status === "won" ? "success" : "");
    if (data.status === "won") {
        active = false;
        guessInput.disabled = true;
        guessBtn.disabled = true;
        await loadHistory();
    } else {
        guessInput.select();
    }
}

async function loadHistory() {
    const response = await fetch("/history");
    const items = await response.json();
    const list = document.getElementById("history-list");
    list.innerHTML = "";
    if (!items.length) {
        list.innerHTML = '<p class="empty">Your wins will appear here.</p>';
        return;
    }
    items.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-item";
        const left = document.createElement("div");
        const name = document.createElement("div");
        name.className = "player";
        name.textContent = item.player_name;
        const detail = document.createElement("div");
        detail.className = "detail";
        detail.textContent = new Date(item.created_at + " UTC").toLocaleDateString();
        left.append(name, detail);
        const score = document.createElement("div");
        score.className = "score";
        score.textContent = item.attempts + " tries";
        row.append(left, score);
        list.append(row);
    });
}

startBtn.addEventListener("click", startGame);
guessBtn.addEventListener("click", submitGuess);
guessInput.addEventListener("keydown", event => { if(event.key === "Enter") submitGuess(); });
document.getElementById("clear-history").addEventListener("click", async () => {
    await fetch("/history/clear", {method:"POST"});
    await loadHistory();
});
loadHistory();
