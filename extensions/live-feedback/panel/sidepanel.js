const toggleButton = document.getElementById("toggleButton");
const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");
const observedText = document.getElementById("observedText");
const characterCount = document.getElementById("characterCount");
const pageLabel = document.getElementById("pageLabel");

let observing = false;
let activeTabId = null;
let panelPort = null;

function renderStatus(message) {
  statusText.textContent = message || (observing ? "Observing active tab" : "Not observing");
  statusDot.classList.toggle("active", observing);
  toggleButton.textContent = observing ? "Stop observing" : "Start observing this tab";
  toggleButton.classList.toggle("stop", observing);
}

function renderText(payload) {
  observedText.textContent = payload.text || "The active field is empty.";
  characterCount.textContent = `${payload.characterCount ?? 0} characters`;
  pageLabel.textContent = payload.pageTitle || "Active page";
}

function showStartupError(error) {
  const detail = error?.message || String(error);
  renderStatus(`Panel initialization failed: ${detail}`);
  observedText.textContent = "The extension panel could not initialize. Reload the extension at chrome://extensions, then reopen this panel.";
}

if (!toggleButton || !statusText || !statusDot || !observedText || !characterCount || !pageLabel) {
  throw new Error("Seshat Live Feedback could not find one or more required panel elements.");
}

try {
  panelPort = chrome.runtime.connect({ name: "seshat-live-feedback-panel" });
  panelPort.onDisconnect.addListener(() => {
    if (observing) {
      observing = false;
      activeTabId = null;
      renderStatus("Extension connection lost. Reload the extension and try again.");
    }
  });
} catch (error) {
  showStartupError(error);
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

toggleButton.addEventListener("click", async () => {
  toggleButton.disabled = true;
  renderStatus("Connecting to the active tab…");

  try {
    const tab = await getActiveTab();
    if (!tab?.id) throw new Error("Chrome did not provide an active tab ID.");

    if (!observing || activeTabId !== tab.id) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content/textObserver.js"]
      });

      const response = await chrome.tabs.sendMessage(tab.id, { type: "SLS_START_OBSERVING" });
      if (!response?.ok) throw new Error("The observer was injected, but did not confirm that it started.");

      activeTabId = tab.id;
      observing = true;
      chrome.runtime.sendMessage({ type: "SLS_OBSERVING_STARTED", tabId: tab.id }).catch(() => {});
      renderStatus("Observing. Focus a text field and begin typing.");
      observedText.textContent = "Observer started. Focus a supported text field and type a few words.";
      characterCount.textContent = "0 characters";
    } else {
      await chrome.tabs.sendMessage(tab.id, { type: "SLS_STOP_OBSERVING" });
      observing = false;
      activeTabId = null;
      chrome.runtime.sendMessage({ type: "SLS_OBSERVING_STOPPED" }).catch(() => {});
      renderStatus("Observation stopped.");
      observedText.textContent = "Observation stopped. Text is no longer being monitored.";
      characterCount.textContent = "0 characters";
    }
  } catch (error) {
    observing = false;
    activeTabId = null;
    const detail = error?.message || String(error);
    renderStatus(`Could not start: ${detail}`);
    observedText.textContent = "No text is being monitored. Check the message above, then try again.";
    characterCount.textContent = "0 characters";
  } finally {
    toggleButton.disabled = false;
  }
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "SLS_OBSERVATION_STOPPED") {
    observing = false;
    activeTabId = null;
    renderStatus("Observation stopped because the panel closed or the active tab changed.");
    observedText.textContent = "Observation has stopped.";
    characterCount.textContent = "0 characters";
    return;
  }
  if (message?.type !== "SLS_TEXT_UPDATE") return;
  if (activeTabId !== null && sender.tab?.id !== activeTabId) return;
  renderText(message);
});

// This visible ready state confirms that sidepanel.js loaded and attached its click handler.
renderStatus("Panel ready. Click Start observing this tab.");
