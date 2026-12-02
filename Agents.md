# Agent Instructions

## Project baseline

- Read [`docs/prd.md`](docs/prd.md) before changing product behavior. It is the source of truth for scope and acceptance criteria.
- This project is a Chrome Manifest V3 extension implemented in plain JavaScript, HTML, and CSS.
- Do not introduce TypeScript, a UI framework, a bundler, a transpiler, or a runtime/build dependency. Use native browser and Chrome extension APIs.
- Keep the implementation small and suitable for loading as an unpacked extension in Chrome.

## Structure and ownership

Keep extension contexts separate. Place files according to these responsibilities, adapting names to the existing tree rather than adding unnecessary layers:

- `manifest.json`: Manifest V3 metadata, entry points, permissions, host permissions, and content-script registration.
- `src/background/`: service worker responsibilities, limited to extension lifecycle and message coordination that needs a background context.
- `src/content/`: page selection detection and sending validated selection context to the extension. Keep page code independent from side-panel UI.
- `src/sidepanel/`: side-panel HTML, CSS, and UI JavaScript; own rendering and user interactions here.
- `src/services/`: isolated translation and pronunciation API integrations.
- `src/storage/`: persistence operations for saved words in `chrome.storage.local`.

Do not add a background script, service, or abstraction unless the relevant responsibility requires it. Keep message payloads small and explicit; do not pass DOM nodes or page HTML between extension contexts.

## Technical constraints

- Use Manifest V3 and `chrome.sidePanel`; the extension action opens the side panel.
- Use `chrome.storage.local` as the only persistence layer. Do not add a server, account, cloud sync, or remote database.
- Detect selection in a content script and communicate through Chrome extension messaging. The closed side panel must not trigger processing, translation, or saving.
- Restrict selection handling to a single English word: trim surrounding whitespace and punctuation, accept letters with optional internal hyphens or apostrophes, normalize to lowercase, and ignore spaces, digits, or non-English characters.
- Store each successfully translated word once, with its Korean meaning, example sentence, and save timestamp. A duplicate must not replace or append to the existing entry.
- Keep translation and pronunciation providers behind small, focused functions/modules so they can be replaced without changing storage or UI code. Use keyless free APIs only; never add API keys or paid services.
- Play pronunciation only after an explicit user action. Prefer dictionary audio over English Web Speech API TTS, and use TTS when dictionary audio is missing or fails.
- Request only the Chrome permissions and host permissions required by the implemented APIs. Do not broaden page access or introduce unrelated permissions.
- Treat network, messaging, audio, and storage failures as failures: surface a useful UI message where applicable and do not report an operation as successful when it failed.

## Coding rules

- Use plain JavaScript with browser-native APIs; do not add dependencies for functionality available in the platform.
- Keep functions focused and keep UI rendering, API calls, and storage operations in their assigned areas.
- Prefer `const`; use `let` only when reassignment is needed. Use descriptive names, early returns for invalid input, and explicit handling of asynchronous results.
- Use `textContent` and DOM methods for displaying dynamic text. Do not inject selected page text or API responses as HTML.
- Avoid global mutable state where practical. Do not add comments that merely repeat what the code does.
- Keep user-facing UI text in Korean and follow the terminology in the PRD.
- Do not implement PRD non-goals (such as phrase translation, URL history, export, search, quizzes, shortcuts, or sync) unless the PRD is changed first.

## Validation

- Validate the changed behavior in Chrome, loaded as an unpacked extension, where browser-level validation is available.
- Check selection filtering and normalization, panel-closed behavior, translation failure without saving, duplicate preservation, local persistence and deletion, and dictionary-audio-to-TTS fallback when those areas change.
- For UI changes, verify both tabs and the empty-state prompt ("단어를 드래그해 보세요").
- Preserve the PRD's success criteria, including meaning shown within 1–2 seconds under normal conditions and saved words surviving browser restarts.
