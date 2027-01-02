import { locales } from '@/lib/app-config';
import { dueWordIds } from '@/lib/data';
import type {
  Progress,
  ReviewWord,
  ReviewWordReason,
  Vocabulary,
} from '@/lib/types';

export function getReviewModel(
  words: Vocabulary[],
  progress: Progress[],
  reviewWords: ReviewWord[],
) {
  const lastReviewed = new Map(
    progress.map((item) => [
      item.word_id,
      item.last_reviewed_at ? Date.parse(item.last_reviewed_at) : 0,
    ]),
  );
  const learnedWords = words.filter((word) => lastReviewed.has(word.id));
  const dueIds = dueWordIds(progress);
  const dueWords = words.filter((word) => dueIds.has(word.id));
  const reasonsByWord = new Map<string, Set<ReviewWordReason>>();
  for (const row of reviewWords) {
    const reasons =
      reasonsByWord.get(row.word_id) ?? new Set<ReviewWordReason>();
    reasons.add(row.reason);
    reasonsByWord.set(row.word_id, reasons);
  }
  const queuedWords = words
    .filter((word) => reasonsByWord.has(word.id))
    .sort((a, b) => a.term.localeCompare(b.term, locales.english));
  return { lastReviewed, learnedWords, dueWords, reasonsByWord, queuedWords };
}
