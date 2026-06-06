const MAPS_PATTERNS = [
  "maps.google.com",
  "google.com/maps"
];

function isMapsUrl(url) {
  if (!url) return false;
  return MAPS_PATTERNS.some(p => url.includes(p));
}

function todayKey() {
  const d = new Date();
  return `day_${d.getFullYear()}_${d.getMonth()}_${d.getDate()}`;
}

async function getState() {
  const data = await chrome.storage.local.get(["totalSeconds", "sessionStart", "isActive"]);
  return {
    totalSeconds: data.totalSeconds || 0,
    isActive: data.isActive || false,
    sessionStart: data.sessionStart || null
  };
}

async function startSession() {
  const state = await getState();
  if (!state.isActive) {
    await chrome.storage.local.set({ isActive: true, sessionStart: Date.now() });
  }
}

async function stopSession() {
  const data = await chrome.storage.local.get(["isActive", "sessionStart", "totalSeconds"]);
  if (data.isActive && data.sessionStart) {
    const elapsed = Math.floor((Date.now() - data.sessionStart) / 1000);
    const newTotal = (data.totalSeconds || 0) + elapsed;

    // Save to daily history
    const key = todayKey();
    const dayData = await chrome.storage.local.get([key]);
    const daySeconds = (dayData[key] || 0) + elapsed;
    await chrome.storage.local.set({
      isActive: false,
      sessionStart: null,
      totalSeconds: newTotal,
      [key]: daySeconds
    });
  }
}

async function checkActiveTab() {
  const windows = await chrome.windows.getAll({ populate: false });
  const focusedWindow = windows.find(w => w.focused);

  // Ignore popup windows (e.g. the extension popup itself)
  if (!focusedWindow || focusedWindow.type === "popup") return;

  const tabs = await chrome.tabs.query({ active: true, windowId: focusedWindow.id });
  const activeTab = tabs[0];
  const onMaps = activeTab && isMapsUrl(activeTab.url);

  if (onMaps) {
    await startSession();
  } else {
    await stopSession();
  }
}

chrome.tabs.onActivated.addListener(checkActiveTab);
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url || changeInfo.status === "complete") checkActiveTab();
});
chrome.windows.onFocusChanged.addListener(checkActiveTab);

chrome.alarms.create("tick", { periodInMinutes: 1 / 60 });
chrome.alarms.onAlarm.addListener(checkActiveTab);
