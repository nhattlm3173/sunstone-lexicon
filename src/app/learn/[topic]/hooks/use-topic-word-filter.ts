import { useState } from "react";
import { getHeadwordKey } from "@/components/study-session/lib/quiz-question";
import type { getTopicWordList } from "../lib/get-topic-model";

const filters = [
  { value: "all", label: "Tất cả" },
  { value: "studied", label: "Đã học" },
  { value: "new", label: "Từ mới" },
] as const;

type WordFilter = (typeof filters)[number]["value"];

export function useTopicWordFilter(words: ReturnType<typeof getTopicWordList>) {
  const [filter, setFilter] = useState<WordFilter>("all");
  const matching = filter === "all" ? words : words.filter((word) => word.studied === (filter === "studied"));
  const byHeadword = new Map<string, (typeof words)[number]>();
  for (const word of matching) {
    const headword = word.headword_id ?? getHeadwordKey(word.term);
    if (!byHeadword.has(headword)) byHeadword.set(headword, word);
  }
  const visible = [...byHeadword.values()];

  function selectFilter(value: string) {
    const next = filters.find((option) => option.value === value);
    if (next) setFilter(next.value);
  }

  return { filter, filters, selectFilter, visible };
}
