import { locales } from '@/lib/app-config';
import {
  dueWordIds,
  getTopicSummaries,
  type VocabularyPreview,
} from '@/lib/data';
import type { Progress } from '@/lib/types';

function getTopicTickets(
  words: VocabularyPreview[],
  progress: Progress[],
  due: ReadonlySet<string>,
) {
  const topics = getTopicSummaries(words, progress);
  const progressById = new Map(progress.map((item) => [item.word_id, item]));
  const previews = new Map<
    string,
    { word: VocabularyPreview; priority: number; lastReviewed: number }
  >();

  for (const word of words) {
    const reviewedAt = progressById.get(word.id)?.last_reviewed_at;
    const lastReviewed = reviewedAt ? Date.parse(reviewedAt) || 0 : 0;
    const priority = due.has(word.id) ? 2 : progressById.has(word.id) ? 1 : 0;
    const current = previews.get(word.topic_id);
    if (
      !current ||
      priority > current.priority ||
      (priority === current.priority && lastReviewed > current.lastReviewed)
    ) {
      previews.set(word.topic_id, { word, priority, lastReviewed });
    }
  }

  return topics
    .flatMap((topic) => {
      const preview = previews.get(topic.id);
      if (!preview) return [];
      return [
        {
          ...topic,
          term: preview.word.term,
          meaning: preview.word.meaning_vi,
          priority: preview.priority,
          lastReviewed: preview.lastReviewed,
        },
      ];
    })
    .sort(
      (a, b) =>
        b.priority - a.priority ||
        b.lastReviewed - a.lastReviewed ||
        a.name.localeCompare(b.name, locales.vietnamese),
    );
}

export function getHomeStats(words: VocabularyPreview[], progress: Progress[]) {
  const publishedIds = new Set(words.map((word) => word.id));
  const publishedProgress = progress.filter((item) =>
    publishedIds.has(item.word_id),
  );
  const learnedCount = new Set(publishedProgress.map((item) => item.word_id))
    .size;
  const dueIds = dueWordIds(publishedProgress);
  const totalAnswers = publishedProgress.reduce(
    (sum, item) => sum + item.correct_count + item.wrong_count,
    0,
  );
  const correctAnswers = publishedProgress.reduce(
    (sum, item) => sum + item.correct_count,
    0,
  );
  const accuracy =
    totalAnswers > 0
      ? `${Math.round((correctAnswers / totalAnswers) * 100)}%`
      : '—';
  const featured = words.find((word) => dueIds.has(word.id)) ?? words[0];
  const featuredWord = featured
    ? {
        topic: featured.topic,
        term: featured.term,
        meaning: featured.meaning_vi,
      }
    : undefined;
  const supporting =
    words.find(
      (word) =>
        word.id !== featured?.id && word.topic_id !== featured?.topic_id,
    ) ?? words.find((word) => word.id !== featured?.id);
  const supportingWord = supporting
    ? {
        topic: supporting.topic,
        term: supporting.term,
        meaning: supporting.meaning_vi,
      }
    : undefined;
  const tickets = getTopicTickets(words, publishedProgress, dueIds);
  return {
    wordCount: words.length,
    learnedCount,
    dueCount: dueIds.size,
    accuracy,
    topicCount: tickets.length,
    tickets: tickets.slice(0, 5),
    featuredWord,
    supportingWord,
  };
}
