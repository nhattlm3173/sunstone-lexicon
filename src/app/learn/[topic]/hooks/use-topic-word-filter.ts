import { useState } from "react";
import type { getTopicWordList } from "../lib/get-topic-model";

const filters = [
  { value: "all", label: "Tất cả" },
  { value: "studied", label: "Đã học" },
  { value: "new", label: "Từ mới" },
] as const;

type WordFilter = (typeof filters)[number]["value"];

export function useTopicWordFilter(words: ReturnType<typeof getTopicWordList>) {
  const [filter, setFilter] = useState<WordFilter>("all");
  const visible = filter === "all" ? words : words.filter((word) => word.studied === (filter === "studied"));

  function selectFilter(value: string) {
    const next = filters.find((option) => option.value === value);
    if (next) setFilter(next.value);
  }

  return { filter, filters, selectFilter, visible };
}
