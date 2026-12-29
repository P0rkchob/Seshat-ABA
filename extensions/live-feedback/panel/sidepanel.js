const toggleButton = document.getElementById("toggleButton");
const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");
const observedText = document.getElementById("observedText");
const characterCount = document.getElementById("characterCount");
const pageLabel = document.getElementById("pageLabel");

let observing = false;
let activeTabId = null;
const panelPort = chrome.runtime.connect({ name: "seshat-live-feedback-panel" });

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

function renderStatus() {
  statusText.textContent = observing ? "Observing active tab" : "Not observing";
  statusDot.classList.toggle("active", observing);
  toggleButton.textContent = observing ? "Stop observing" : "Start observing this tab";
  toggleButton.classList.toggle("stop", observing);
}

function renderText(payload) {
  observedText.textContent = payload.text || "The active field is empty.";
  characterCount.textContent = `${payload.characterCount ?? 0} characters`;
  pageLabel.textContent = payload.pageTitle || "Active page";
}

toggleButton.addEventListener("click", async () => {
  toggleButton.disabled = true;
  try {
    const tab = await getActiveTab();
    if (!tab?.id) throw new Error("No active browser tab was found.");

    if (!observing || activeTabId !== tab.id) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content/textObserver.js"]
      });
      await chrome.tabs.sendMessage(tab.id, { type: "SLS_START_OBSERVING" });
      activeTabId = tab.id;
      observing = true;
      chrome.runtime.sendMessage({ type: "SLS_OBSERVING_STARTED", tabId: tab.id }).catch(() => {});
      renderStatus();
    } else {
      await chrome.tabs.sendMessage(tab.id, { type: "SLS_STOP_OBSERVING" });
      observing = false;
      activeTabId = null;
      chrome.runtime.sendMessage({ type: "SLS_OBSERVING_STOPPED" }).catch(() => {});
      renderStatus();
      observedText.textContent = "Observation stopped. Text is no longer being monitored.";
      characterCount.textContent = "0 characters";
    }
  } catch (error) {
    statusText.textContent = error.message || "Unable to observe this page.";
    observing = false;
    activeTabId = null;
    renderStatus();
  } finally {
    toggleButton.disabled = false;
  }
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "SLS_OBSERVATION_STOPPED") {
    observing = false;
    activeTabId = null;
    renderStatus();
    observedText.textContent = "Observation stopped because the panel closed or the active tab changed.";
    characterCount.textContent = "0 characters";
    return;
  }
  if (message?.type !== "SLS_TEXT_UPDATE") return;
  if (activeTabId !== null && sender.tab?.id !== activeTabId) return;
  renderText(message);
});

renderStatus();
