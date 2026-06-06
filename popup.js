function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, "0")).join(":");
}

function formatShort(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function dayKey(date) {
  return `day_${date.getFullYear()}_${date.getMonth()}_${date.getDate()}`;
}

function dayLabel(date, isToday) {
  if (isToday) return "Heute";
  const days = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  return days[date.getDay()];
}

// --- Timer Tab ---
async function updateTimer() {
  const data = await chrome.storage.local.get(["totalSeconds", "isActive", "sessionStart"]);
  const totalSeconds = data.totalSeconds || 0;
  const isActive = data.isActive || false;
  const sessionStart = data.sessionStart || null;

  let liveTotal = totalSeconds;
  let sessionSecs = 0;

  if (isActive && sessionStart) {
    sessionSecs = Math.floor((Date.now() - sessionStart) / 1000);
    liveTotal = totalSeconds + sessionSecs;
  }

  document.getElementById("totalTime").textContent = formatTime(liveTotal);
  document.getElementById("totalTime").className = "timer-value " + (isActive ? "active" : "inactive");
  document.getElementById("sessionTime").textContent = isActive ? formatShort(sessionSecs) : "—";

  const dot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  if (isActive) {
    dot.classList.add("active");
    statusText.textContent = "Gerade auf Maps";
  } else {
    dot.classList.remove("active");
    statusText.textContent = "Nicht auf Maps";
  }
}

// --- History Tab ---
async function updateHistory() {
  const today = new Date();
  const keys = [];
  const dates = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    keys.push(dayKey(d));
    dates.push(d);
  }

  // Also add live session seconds to today's count
  const allKeys = [...keys, "totalSeconds", "isActive", "sessionStart"];
  const data = await chrome.storage.local.get(allKeys);

  // Add current live session to today
  let liveExtra = 0;
  if (data.isActive && data.sessionStart) {
    liveExtra = Math.floor((Date.now() - data.sessionStart) / 1000);
  }

  const values = keys.map((k, i) => {
    let secs = data[k] || 0;
    if (i === 0) secs += liveExtra; // today
    return secs;
  });

  const maxVal = Math.max(...values, 1);
  const totalAll = values.reduce((a, b) => a + b, 0);

  const list = document.getElementById("historyList");
  list.innerHTML = "";

  dates.forEach((date, i) => {
    const isToday = i === 0;
    const secs = values[i];

    const row = document.createElement("div");
    row.className = "history-row" + (isToday ? " today" : "");

    const label = document.createElement("div");
    label.className = "history-day" + (isToday ? " today-label" : "");
    label.textContent = dayLabel(date, isToday);

    const barWrap = document.createElement("div");
    barWrap.className = "history-bar-wrap";
    const bar = document.createElement("div");
    bar.className = "history-bar";
    bar.style.width = secs > 0 ? `${Math.round((secs / maxVal) * 100)}%` : "0%";
    barWrap.appendChild(bar);

    const time = document.createElement("div");
    time.className = "history-time";
    time.textContent = secs > 0 ? formatShort(secs) : "—";

    row.appendChild(label);
    row.appendChild(barWrap);
    row.appendChild(time);
    list.appendChild(row);
  });

  document.getElementById("historyTotal").textContent =
    `Gesamt letzte 7 Tage: ${formatShort(totalAll)}`;
}

// --- Tab switching ---
let currentTab = "timer";
let timerInterval = null;

function showTab(tab) {
  currentTab = tab;
  document.getElementById("viewTimer").classList.toggle("hidden", tab !== "timer");
  document.getElementById("viewHistory").classList.toggle("hidden", tab !== "history");
  document.getElementById("tabTimer").classList.toggle("active", tab === "timer");
  document.getElementById("tabHistory").classList.toggle("active", tab === "history");

  if (tab === "history") updateHistory();
}

document.getElementById("tabTimer").addEventListener("click", () => showTab("timer"));
document.getElementById("tabHistory").addEventListener("click", () => showTab("history"));

// --- Reset ---
document.getElementById("resetBtn").addEventListener("click", async () => {
  // Clear everything including day keys
  await chrome.storage.local.clear();
  updateTimer();
});

// --- Init ---
updateTimer();
timerInterval = setInterval(() => {
  if (currentTab === "timer") updateTimer();
  else updateHistory();
}, 1000);
