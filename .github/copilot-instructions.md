# Copilot instructions

## Requirements and implementation constraints

- Read [`docs/prd.md`](../docs/prd.md) before adding or changing product behavior.
- Follow [`Agents.md`](../Agents.md) for the repository's JavaScript, extension-context, and scope constraints.
- This is a plain JavaScript, HTML, and CSS Chrome Manifest V3 extension. Keep it loadable directly from the repository root; there is no build or dependency-install step.

## Architecture

- [`manifest.json`](../manifest.json) is the extension entry point. It registers `src/background/service-worker.js`, grants the `sidePanel` permission, and points `side_panel.default_path` at the side-panel document.
- On installation, the service worker calls `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })`. The panel document is `src/sidepanel/index.html`, with its presentation in `styles.css` and message handling in `sidepanel.js`.
- Page selection is detected by `src/content/selection.js`, which sends only a normalized single word and its sentence example. The service worker forwards it only while a `SIDE_PANEL` context is open; the side panel renders the received text.
- Translation is isolated in `src/services/translation.js` and currently uses MyMemory's keyless English-to-Korean endpoint. The side panel displays a loading state, the returned meaning, or an explicit failure message. Keep API calls out of the content script.
- Saved words are handled by `src/storage/words.js` through `chrome.storage.local`; successful translations are saved once with their example and timestamp. Duplicate selections preserve the existing record.
- Pronunciation remains a follow-on responsibility. Add only the host permission it requires when implemented.
- Chrome 116 is the declared minimum version in `manifest.json`. Keep APIs and manifest changes compatible with that minimum.

## Repository-specific conventions

- When implementing or changing a feature, follow [`feature-operation-logging`](skills/feature-operation-logging/SKILL.md) to log completed successes and failures in the correct Chrome extension console without exposing sensitive or unnecessary page data.
- Preserve the separation between the Manifest, background lifecycle/message coordination, content scripts, side-panel presentation, API integrations, and storage described in `Agents.md`.
- The side panel is the primary UI and its visible text should remain Korean, matching the PRD.
- Keep extension permissions narrow. The MyMemory host permission and Chrome storage permission are declared in `manifest.json`; add other API host permissions only when those integrations are implemented.
- Product behavior comes from the PRD: only process a single normalized English word; save successful translations locally without duplicates; do not autoplay pronunciation; and keep the PRD's non-goals out of scope unless the PRD changes.
- There is no package manifest or configured test/lint runner. Do not assume npm scripts or add a build system for the extension.

## Validation

- Syntax-check the background script with `node --check src/background/service-worker.js`.
- For the current user-visible behavior, open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, select the repository root, and click the extension toolbar icon. Confirm the side panel opens, then select an English word in a web page and confirm the normalized word, Korean meaning, and sentence appear in the panel.
- Verify that selections containing spaces, digits, or non-English characters are ignored, failed translations are not saved, duplicate words preserve their original entry, and selections made while the panel is closed are not forwarded. No single-test command is configured yet.
