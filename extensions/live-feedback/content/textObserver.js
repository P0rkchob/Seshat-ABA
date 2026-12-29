(() => {
  if (window.__seshatLiveFeedbackObserver) return;

  let active = false;
  let timer = null;
  let lastText = "";
  let mutationObserver = null;

  const isSupportedField = (element) => {
    if (!(element instanceof HTMLElement)) return false;
    if (element instanceof HTMLTextAreaElement) return true;
    if (element instanceof HTMLInputElement) {
      return ["text", "search", "url", "email"].includes(element.type);
    }
    return element.isContentEditable;
  };

  const readText = (element) => {
    if (!isSupportedField(element)) return "";
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      return element.value || "";
    }
    return element.innerText || element.textContent || "";
  };

  const getActiveField = () => {
    const element = document.activeElement;
    return isSupportedField(element) ? element : null;
  };

  const publish = () => {
    if (!active) return;
    const field = getActiveField();
    if (!field) return;

    const text = readText(field);
    if (text === lastText) return;
    lastText = text;

    chrome.runtime.sendMessage({
      type: "SLS_TEXT_UPDATE",
      text,
      fieldType: field instanceof HTMLTextAreaElement
        ? "textarea"
        : field instanceof HTMLInputElement
          ? "input"
          : "contenteditable",
      pageTitle: document.title,
      characterCount: text.length
    }).catch(() => {});
  };

  const schedulePublish = () => {
    clearTimeout(timer);
    timer = setTimeout(publish, 350);
  };

  const onInput = (event) => {
    if (isSupportedField(event.target)) schedulePublish();
  };

  const onFocus = (event) => {
    if (!isSupportedField(event.target)) return;
    lastText = "";
    schedulePublish();
  };

  const start = () => {
    if (active) {
      schedulePublish();
      return;
    }
    active = true;
    document.addEventListener("input", onInput, true);
    document.addEventListener("focusin", onFocus, true);

    mutationObserver = new MutationObserver(() => {
      if (getActiveField()?.isContentEditable) schedulePublish();
    });
    mutationObserver.observe(document.documentElement, {
      subtree: true,
      childList: true,
      characterData: true
    });
    publish();
  };

  const stop = () => {
    active = false;
    clearTimeout(timer);
    document.removeEventListener("input", onInput, true);
    document.removeEventListener("focusin", onFocus, true);
    mutationObserver?.disconnect();
    mutationObserver = null;
    lastText = "";
  };

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "SLS_START_OBSERVING") {
      start();
      sendResponse({ ok: true, active: true });
    }
    if (message?.type === "SLS_STOP_OBSERVING") {
      stop();
      sendResponse({ ok: true, active: false });
    }
    return true;
  });

  window.__seshatLiveFeedbackObserver = { start, stop };
})();
