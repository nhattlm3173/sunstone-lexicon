import { getHomeStats } from '@/app/_home/lib/get-home-stats';
import { getReviewCalendar } from '@/app/review/lib/get-review-calendar';
import { getWordProfileModel } from '@/app/words/[wordId]/lib/get-word-profile-model';
import type { D1Database } from '@cloudflare/workers-types';
import { readPracticeStart } from '@/lib/catalog-data';
import {
  getProgress,
  getReviewWords,
  getStudyVocabulary,
  getTopicIdentity,
  getVocabularyPreview,
  getWordVocabulary,
  dueWordIds,
} from '@/lib/data';

async function overview(db: D1Database, userId: string) {
  const [words, progress] = await Promise.all([
    getVocabularyPreview(db),
    getProgress(db, userId),
  ]);
  return getHomeStats(words, progress);
}

async function topic(db: D1Database, userId: string, id: string) {
  const found = await getTopicIdentity(db, id);
  if (!found) return null;
  const progress = await db
    .prepare(
      `
    SELECT count(*) AS count, count(p.word_id) AS studiedCount FROM vocabulary v
    LEFT JOIN user_word_progress p ON p.word_id = v.id AND p.user_id = ?
    WHERE v.topic_id = ? AND v.is_published = 1
  `,
    )
    .bind(userId, found.id)
    .first<{ count: number; studiedCount: number }>();
  return {
    title: found.name,
    count: progress?.count ?? 0,
    studiedCount: progress?.studiedCount ?? 0,
  };
}

async function word(db: D1Database, userId: string, id: string) {
  const words = await getWordVocabulary(db, id);
  const selected = words.find((item) => item.id === id);
  if (!selected) return null;
  const [progress, reviewWords] = await Promise.all([
    getProgress(db, userId, [selected]),
    getReviewWords(db, userId, [selected]),
  ]);
  return getWordProfileModel(selected, words, progress, reviewWords);
}

async function review(db: D1Database, userId: string) {
  const [words, progress, count] = await Promise.all([
    getStudyVocabulary(db, userId),
    getProgress(db, userId),
    db
      .prepare(
        'SELECT count(*) AS total FROM vocabulary WHERE is_published = 1',
      )
      .first<{ total: number }>(),
  ]);
  const learned = new Set(progress.map(({ word_id }) => word_id));
  const due = dueWordIds(progress);
  return {
    wordCount: count?.total ?? 0,
    learnedCount: words.filter(({ id }) => learned.has(id)).length,
    dueCount: words.filter(({ id }) => due.has(id)).length,
    calendar: getReviewCalendar(words, progress),
  };
}

export const workspaceReaders = {
  overview,
  topic,
  word,
  practice: readPracticeStart,
  review,
};
export type WorkspaceData = {
  [K in keyof typeof workspaceReaders]: NonNullable<
    Awaited<ReturnType<(typeof workspaceReaders)[K]>>
  >;
};
