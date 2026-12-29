# Seshat Live Feedback

A separate, local-first Chrome Manifest V3 extension companion for Seshat-ABA.

## Current foundation prototype

- Opens a Chrome side panel from the extension toolbar.
- Requires the user to manually start observation for the active tab.
- Injects a content observer only after that explicit action.
- Detects standard text inputs, textareas, and content-editable fields.
- Debounces text updates and displays the active field's text in the side panel.
- Includes manual service and documentation-section selectors as placeholders for the combined context system.
- Does not rewrite, submit, persist, or transmit note text.

## Load the unpacked extension

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Select this `extensions/live-feedback` directory.
5. Pin Seshat Live Feedback if desired.
6. Open `test-page.html` from this directory in a browser tab.
7. Open the extension and select **Start observing this tab**.
8. Type fictional sample text into either test field.

The extension uses Manifest V3 and Chrome's side-panel API. The root Seshat-ABA Vite application does not need to run for this prototype.

## Privacy and safety boundaries

- Text is processed in the active browser session and held in extension/page memory only.
- No note text is written to extension storage, local storage, or a server.
- No external AI service or API is used.
- Observation is user-initiated and can be stopped from the side panel.
- This prototype is not approved for PHI or production clinical use.
- Browser restrictions may prevent injection into privileged pages such as browser settings, the Chrome Web Store, and some PDF viewers.

## Next milestones

1. Add a local analysis pipeline and structured feedback findings.
2. Add inline indicators coordinated with the side panel.
3. Add automatic context suggestions with clinician confirmation and manual override.
4. Add site-specific adapters and broader compatibility tests.
