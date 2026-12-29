let observedTabId = null;

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "SLS_OBSERVING_STARTED" && Number.isInteger(message.tabId)) {
    observedTabId = message.tabId;
  }
  if (message?.type === "SLS_OBSERVING_STOPPED") {
    observedTabId = null;
  }
});

async function stopObservedTab() {
  if (observedTabId === null) return;
  const tabId = observedTabId;
  observedTabId = null;
  try {
    await chrome.tabs.sendMessage(tabId, { type: "SLS_STOP_OBSERVING" });
  } catch {
    // The tab may have navigated or closed; no text is retained by the worker.
  }
  chrome.runtime.sendMessage({ type: "SLS_OBSERVATION_STOPPED" }).catch(() => {});
}

chrome.tabs.onActivated.addListener(({ tabId }) => {
  if (observedTabId !== null && tabId !== observedTabId) {
    stopObservedTab();
  }
});

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "seshat-live-feedback-panel") return;
  port.onDisconnect.addListener(() => {
    stopObservedTab();
  });
});
