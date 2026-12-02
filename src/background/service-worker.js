chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error) => {
    console.error("사이드 패널 동작을 설정하지 못했습니다.", error);
  });
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (
    message?.type !== "PAGE_WORD_SELECTED" ||
    !sender.tab ||
    !isValidSelection(message)
  ) {
    return;
  }

  void forwardSelectionToOpenPanel(message);
});

function isValidSelection(message) {
  return (
    typeof message.word === "string" &&
    /^[a-z]+(?:[-'][a-z]+)*$/.test(message.word) &&
    typeof message.example === "string"
  );
}

async function forwardSelectionToOpenPanel(message) {
  try {
    const panelContexts = await chrome.runtime.getContexts({
      contextTypes: ["SIDE_PANEL"]
    });

    if (panelContexts.length === 0) {
      return;
    }

    await chrome.runtime.sendMessage({
      type: "PANEL_WORD_SELECTED",
      word: message.word,
      example: message.example
    });
  } catch (error) {
    console.error("선택한 단어를 사이드 패널로 전달하지 못했습니다.", error);
  }
}
