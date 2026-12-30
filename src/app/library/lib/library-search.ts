import { locales } from "@/lib/app-config";
import { getHeadwordKey } from "@/components/study-session/lib/quiz-question";
import type { Vocabulary } from "@/lib/types";

type LibrarySearchWord = Pick<Vocabulary, "id" | "headword_id" | "term" | "part_of_speech" | "meaning_vi" | "topic">;

export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("đ", "d").trim().replace(/\s+/g, " ");
}

export function indexLibraryWords(words: readonly LibrarySearchWord[]) {
  return words.map((word) => ({
    word,
    headword: word.headword_id ?? getHeadwordKey(word.term),
    term: normalizeSearch(word.term),
    meaning: normalizeSearch(word.meaning_vi),
  }));
}

export function searchLibrary(index: ReturnType<typeof indexLibraryWords>, search: string) {
  if (!search) return [];
  const matches = new Map<string, LibrarySearchWord>();
  for (const { word, headword, term, meaning } of index) {
    if (matches.has(headword) || (!term.includes(search) && !meaning.includes(search))) continue;
    matches.set(headword, word);
  }
  return [...matches.values()].sort((a, b) => a.term.localeCompare(b.term, locales.english));
}
