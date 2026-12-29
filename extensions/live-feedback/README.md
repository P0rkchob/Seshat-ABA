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
- Displays actionable startup errors instead of silently resetting the status.

## Load the unpacked extension

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Select this `extensions/live-feedback` directory.
5. Pin Seshat Live Feedback if desired.
6. Open `test-page.html` from this directory in a browser tab.
7. If the test page address begins with `file://`, return to `chrome://extensions`, open **Details** for Seshat Live Feedback, and enable **Allow access to file URLs**. Chrome blocks extension injection into local files until this setting is enabled.
8. Reload the test page after enabling file access.
9. Open the extension and select **Start observing this tab**.
10. Focus one of the test fields and type fictional sample text.

Alternatively, test on a normal website with a standard text field. Chrome's built-in pages (such as `chrome://extensions`), the Chrome Web Store, and some PDF viewers do not allow extension injection.

## Troubleshooting

- If the panel reports a file access error, enable **Allow access to file URLs** in the extension's Details page and reload the test page.
- If Chrome says it cannot access the page, try a normal website or the supplied test page.
- After changing extension source files, open `chrome://extensions` and press the extension's reload button, then reload the test page.
- The first prototype observes the currently focused text field. Click into a textarea, input, or content-editable field before typing.

## Privacy and safety boundaries

- Text is processed in the active browser session and held in extension/page memory only.
- No note text is written to extension storage, local storage, or a server.
- No external AI service or API is used.
- Observation is user-initiated and can be stopped from the side panel.
- This prototype is not approved for PHI or production clinical use.

## Next milestones

1. Add a local analysis pipeline and structured feedback findings.
2. Add inline indicators coordinated with the side panel.
3. Add automatic context suggestions with clinician confirmation and manual override.
4. Add site-specific adapters and broader compatibility tests.
