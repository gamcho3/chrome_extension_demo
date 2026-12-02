const TEXT_BLOCK_TAGS = new Set([
  "ARTICLE",
  "BLOCKQUOTE",
  "DIV",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "LI",
  "P",
  "PRE",
  "SECTION"
]);

let extensionContextInvalidated = false;

document.addEventListener("mouseup", () => {
  if (extensionContextInvalidated) {
    return;
  }

  const selection = window.getSelection();

  if (!selection || selection.isCollapsed) {
    return;
  }

  const word = normalizeWord(selection.toString());

  if (!word) {
    return;
  }

  console.log("[뉴스 단어 저장] 단어 감지:", word);

  try {
    chrome.runtime.sendMessage({
      type: "PAGE_WORD_SELECTED",
      word,
      example: extractExample(selection, word)
    }).catch(handleMessageError);
  } catch (error) {
    handleMessageError(error);
  }
});

function handleMessageError(error) {
  const errorMessage = error instanceof Error ? error.message : String(error);

  if (errorMessage.includes("Extension context invalidated")) {
    extensionContextInvalidated = true;
    console.error(
      "[뉴스 단어 저장] 확장 프로그램이 다시 로드되었습니다. 이 페이지를 새로고침하세요.",
      error
    );
    return;
  }

  console.debug("선택한 단어를 확장 프로그램에 전달하지 못했습니다.", error);
}

function normalizeWord(selectedText) {
  const trimmedText = selectedText.trim().replace(/^\p{P}+|\p{P}+$/gu, "");

  if (!/^[A-Za-z]+(?:[-'][A-Za-z]+)*$/.test(trimmedText)) {
    return null;
  }

  return trimmedText.toLowerCase();
}

function extractExample(selection, fallback) {
  const range = selection.getRangeAt(0);
  const container = getTextBlock(range.commonAncestorContainer);

  if (!container) {
    return fallback;
  }

  try {
    const text = container.textContent || "";
    const prefix = range.cloneRange();
    prefix.selectNodeContents(container);
    prefix.setEnd(range.startContainer, range.startOffset);

    const suffix = range.cloneRange();
    suffix.selectNodeContents(container);
    suffix.setStart(range.endContainer, range.endOffset);

    const startIndex = prefix.toString().length;
    const endIndex = text.length - suffix.toString().length;
    const precedingBoundary = Math.max(
      text.lastIndexOf(".", startIndex - 1),
      text.lastIndexOf("!", startIndex - 1),
      text.lastIndexOf("?", startIndex - 1),
      text.lastIndexOf("\n", startIndex - 1)
    );
    const followingBoundaries = [
      text.indexOf(".", endIndex),
      text.indexOf("!", endIndex),
      text.indexOf("?", endIndex),
      text.indexOf("\n", endIndex)
    ].filter((index) => index >= 0);
    const nextBoundary = followingBoundaries.length > 0
      ? Math.min(...followingBoundaries) + 1
      : text.length;
    const example = text.slice(precedingBoundary + 1, nextBoundary).trim();

    return example || fallback;
  } catch (error) {
    console.debug("선택한 문장의 예문을 추출하지 못했습니다.", error);
    return fallback;
  }
}

function getTextBlock(node) {
  let element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;

  while (element && element !== document.body) {
    if (TEXT_BLOCK_TAGS.has(element.tagName)) {
      return element;
    }

    element = element.parentElement;
  }

  return element || document.body;
}
