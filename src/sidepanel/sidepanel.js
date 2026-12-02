import { translateWord } from "../services/translation.js";
import { findSavedWord, saveWordOnce } from "../storage/words.js";

const emptyState = document.querySelector("#empty-state");
const selectionView = document.querySelector("#selection");
const selectedWord = document.querySelector("#selected-word");
const selectedMeaning = document.querySelector("#selected-meaning");
const selectedExample = document.querySelector("#selected-example");
const recordStatus = document.querySelector("#record-status");

let latestSelectionRequest = 0;

chrome.runtime.onMessage.addListener((message) => {
  if (
    message?.type !== "PANEL_WORD_SELECTED" ||
    !isValidSelection(message)
  ) {
    return;
  }

  selectedWord.textContent = message.word;
  selectedMeaning.textContent = "뜻을 가져오는 중...";
  selectedExample.textContent = message.example;
  recordStatus.textContent = "저장 여부 확인 중...";
  emptyState.hidden = true;
  selectionView.hidden = false;

  const requestId = ++latestSelectionRequest;
  void processSelection(message, requestId);
});

function isValidSelection(message) {
  return (
    typeof message.word === "string" &&
    /^[a-z]+(?:[-'][a-z]+)*$/.test(message.word) &&
    typeof message.example === "string"
  );
}

async function processSelection(message, requestId) {
  let existingWord;

  try {
    existingWord = await findSavedWord(message.word);
  } catch (error) {
    console.error("저장된 단어를 확인하지 못했습니다.", error);

    if (requestId === latestSelectionRequest) {
      selectedMeaning.textContent = "";
      recordStatus.textContent = "저장 상태를 확인하지 못했습니다";
    }
    return;
  }

  if (existingWord) {
    if (requestId === latestSelectionRequest) {
      selectedMeaning.textContent = existingWord.meaning;
      selectedExample.textContent = existingWord.example;
      recordStatus.textContent = "이미 저장된 단어";
    }
    return;
  }

  let meaning;

  try {
    meaning = await translateWord(message.word);
  } catch (error) {
    console.error("단어 뜻을 가져오지 못했습니다.", error);

    if (requestId === latestSelectionRequest) {
      selectedMeaning.textContent = "뜻을 가져오지 못했습니다";
      recordStatus.textContent = "";
    }
    return;
  }

  let result;

  try {
    result = await saveWordOnce({
      word: message.word,
      meaning,
      example: message.example,
      savedAt: Date.now()
    });
  } catch (error) {
    console.error("번역한 단어를 저장하지 못했습니다.", error);

    if (requestId === latestSelectionRequest) {
      selectedMeaning.textContent = meaning;
      recordStatus.textContent = "저장하지 못했습니다";
    }
    return;
  }

  if (requestId === latestSelectionRequest) {
    selectedMeaning.textContent = result.word.meaning;
    selectedExample.textContent = result.word.example;
    recordStatus.textContent = result.saved ? "저장됨" : "이미 저장된 단어";
  }
}
