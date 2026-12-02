const TRANSLATION_ENDPOINT = "https://api.mymemory.translated.net/get";

export async function translateWord(word) {
  if (!/^[a-z]+(?:[-'][a-z]+)*$/.test(word)) {
    throw new TypeError("번역할 단어 형식이 올바르지 않습니다.");
  }

  const url = new URL(TRANSLATION_ENDPOINT);
  url.searchParams.set("q", word);
  url.searchParams.set("langpair", "en|ko");

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`번역 API 요청 실패 (${response.status})`);
  }

  const data = await response.json();
  const meaning = data.responseData?.translatedText?.trim();

  if (Number(data.responseStatus) !== 200 || !meaning) {
    throw new Error(data.responseDetails || "번역 결과가 비어 있습니다.");
  }

  return meaning;
}
