const STORAGE_KEY = "words";
let writeQueue = Promise.resolve();

export async function getSavedWords() {
  const storedData = await chrome.storage.local.get(STORAGE_KEY);

  if (!Object.prototype.hasOwnProperty.call(storedData, STORAGE_KEY)) {
    return [];
  }

  const words = storedData[STORAGE_KEY];

  if (!Array.isArray(words)) {
    throw new Error("저장된 단어 데이터 형식이 올바르지 않습니다.");
  }

  return sortWords(words);
}

export async function findSavedWord(word) {
  const words = await getSavedWords();
  return words.find((savedWord) => savedWord.word === word) || null;
}

export function saveWordOnce(wordEntry) {
  const operation = writeQueue.then(async () => {
    const words = await getSavedWords();
    const existingWord = words.find((savedWord) => savedWord.word === wordEntry.word);

    if (existingWord) {
      return { word: existingWord, saved: false };
    }

    const updatedWords = sortWords([wordEntry, ...words]);
    await chrome.storage.local.set({ [STORAGE_KEY]: updatedWords });

    return { word: wordEntry, saved: true };
  });

  writeQueue = operation.catch(() => {});
  return operation;
}

function sortWords(words) {
  return [...words].sort((first, second) => second.savedAt - first.savedAt);
}
