import { dueWordIds, getTopicSummaries } from "@/lib/data";
import type { Progress, Vocabulary } from "@/lib/types";

export function getHomeStats(words: Vocabulary[], progress: Progress[]) {
  const publishedIds = new Set(words.map((word) => word.id));
  const publishedProgress = progress.filter((item) => publishedIds.has(item.word_id));
  const learnedCount = new Set(publishedProgress.map((item) => item.word_id)).size;
  const dueCount = dueWordIds(publishedProgress).size;
  const totalAnswers = publishedProgress.reduce((sum, item) => sum + item.correct_count + item.wrong_count, 0);
  const correctAnswers = publishedProgress.reduce((sum, item) => sum + item.correct_count, 0);
  const accuracy = totalAnswers > 0 ? `${Math.round(correctAnswers / totalAnswers * 100)}%` : "—";
  return { wordCount: words.length, learnedCount, dueCount, accuracy, topics: getTopicSummaries(words, progress) };
}
