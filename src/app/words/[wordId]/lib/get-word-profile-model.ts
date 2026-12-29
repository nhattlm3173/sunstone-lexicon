import { dueWordIds } from "@/lib/data";
import type { Progress, ReviewWord, Vocabulary } from "@/lib/types";

const vietnamDateTime = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

function getSourceLink(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function getWordProfileModel(word: Vocabulary, progress: Progress[], reviewWords: ReviewWord[]) {
  const stats = progress.find(({ word_id }) => word_id === word.id);
  const dueTime = stats ? Date.parse(stats.due_at) : NaN;
  const dueText = Number.isFinite(dueTime) ? vietnamDateTime.format(dueTime) : null;
  const reasons = new Set(reviewWords.filter(({ word_id }) => word_id === word.id).map(({ reason }) => reason));

  return {
    word,
    stats,
    dueText,
    isDue: Boolean(stats && dueWordIds([stats]).has(word.id)),
    marked: reasons.has("manual"),
    answeredIncorrectly: reasons.has("incorrect"),
    sourceLink: getSourceLink(word.source_url),
  };
}
