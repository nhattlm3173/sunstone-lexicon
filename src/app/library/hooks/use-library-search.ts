"use client";

import { useRef, useState } from "react";
import type { Vocabulary } from "@/lib/types";

export type LibrarySearchWord = Pick<Vocabulary, "id" | "term" | "meaning_vi" | "topic">;

function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("đ", "d").trim().replace(/\s+/g, " ");
}

export function useLibrarySearch(words: LibrarySearchWord[]) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const search = normalizeSearch(query);
  const results = search
    ? words.filter(({ term, meaning_vi }) => normalizeSearch(term).includes(search) || normalizeSearch(meaning_vi).includes(search))
      .sort((a, b) => a.term.localeCompare(b.term, "en"))
    : [];

  function clearQuery() {
    setQuery("");
    inputRef.current?.focus();
  }

  return { query, setQuery, clearQuery, inputRef, isSearching: Boolean(search), results };
}
