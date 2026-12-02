---
name: feature-operation-logging
description: Add clear success and failure console logs whenever implementing or changing a user-visible feature or important operation in this Chrome extension.
---

# Feature operation logging

When implementing or changing a feature, make its important operation outcomes observable with console logs. Keep the existing behavior and error handling intact.

## Logging rules

- Log success only after the operation has actually completed. For example, log a save as successful only after `chrome.storage.local.set` resolves.
- Log a failure where the operation is handled. Include the operation name and the error object, and keep the error visible to the caller or user through the existing error path; do not turn a failure into success.
- Use `console.info` or `console.log` for success and `console.error` for failure. Use a consistent, concise feature prefix, such as `[단어 저장] 성공` or `[번역] 실패`.
- Do not log expected no-op outcomes, such as an empty or invalid selection being ignored, as failures.
- Avoid duplicate logs for the same failure across layers. Prefer logging at the boundary that can explain the operation's outcome.
- Never log credentials, tokens, or unnecessary user/page data. In particular, do not log full page text, example sentences, API payloads, or complete saved records merely to indicate success.
- Do not add a logging abstraction or dependency when a direct log at the operation boundary is sufficient. Reuse an existing helper if the project already has one.

## Chrome extension contexts

Put each log in the context that performs the operation, and tell the user where to find it when documenting or reporting the change:

- Content scripts, including `src/content/selection.js`: the inspected web page's DevTools Console.
- Side panel code: the side panel's DevTools Console.
- Service worker code: the extension service worker inspector opened from `chrome://extensions`.

Do not treat a content-script log as proof that a later message, translation, or save succeeded. Log each stage only after that stage's result is known.

## Async operations

For asynchronous operations, log success after the awaited operation resolves. Handle rejected promises and synchronous exceptions through the existing error path, logging the failure once. Do not swallow errors just to emit a log.

```js
try {
  const result = await performOperation();
  console.info("[기능명] 성공");
  return result;
} catch (error) {
  console.error("[기능명] 실패", error);
  throw error;
}
```

Adapt the example to the module's existing error-handling pattern; do not add a catch-and-rethrow when the caller already owns logging and error reporting.

## Verification

- Exercise both a successful and a failing outcome for the changed operation where practical.
- Confirm each outcome produces the appropriate log in the correct extension context.
- Confirm failures still reach the existing UI or caller and are not reported as successful.
- Run the smallest relevant existing validation command. This repository has no configured test or lint runner; do not add one solely for logging.
