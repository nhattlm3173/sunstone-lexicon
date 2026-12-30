"use client";

import { useRef, useState } from "react";
import { useWorkspaceData } from "@/components/workspace-data/use-workspace-data";
import { indexLibraryWords, normalizeSearch, searchLibrary } from "../lib/library-search";

export function useLibrarySearch(userId: string) {
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(30);
  const inputRef = useRef<HTMLInputElement>(null);
  const search = normalizeSearch(query);
  const isSearching = Boolean(search);
  const { data, error, isValidating, mutate } = useWorkspaceData(userId, "search", undefined, isSearching);
  const index = data ? indexLibraryWords(data) : [];
  const results = searchLibrary(index, search);
  const failed = isSearching && !data && Boolean(error) && !isValidating;

  function changeQuery(value: string) {
    setQuery(value);
    setVisibleCount(30);
  }

  function clearQuery() {
    changeQuery("");
    inputRef.current?.focus();
  }

  return {
    query, changeQuery, clearQuery, inputRef, isSearching,
    loading: isSearching && !data && !failed, failed, retry: () => void mutate(),
    results: results.slice(0, visibleCount), total: results.length, showMore: () => setVisibleCount((count) => count + 30),
  };
}
