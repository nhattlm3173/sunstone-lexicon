import "server-only";

import type { D1Database } from "@cloudflare/workers-types";
import { redirect } from "next/navigation";
import { appRoutes, locales, studyConfig, workspaceConfig } from "@/lib/app-config";
import { getViewer } from "@/lib/auth/server";
import type { Progress, ReviewWord, Vocabulary } from "@/lib/types";

type TopicSummary = { id: string; name: string; count: number; studied: number; terms: string[] };
export type VocabularyPreview = Pick<Vocabulary, "id" | "topic_id" | "topic" | "term" | "meaning_vi">;
type VocabularySearch = Pick<Vocabulary, "id" | "headword_id" | "term" | "part_of_speech" | "meaning_vi" | "topic">;

const vocabularyFields = `
  v.id, v.key, v.term, v.headword_id, v.part_of_speech, v.meaning_vi, v.example_en,
  v.example_vi, v.ipa, v.collocation, v.topic_id, t.name AS topic, v.topic AS legacy_topic,
  v.level, v.source_title, v.source_url, v.source_license
`;

export async function requireUser() {
  const { context, user } = await getViewer();
  if (!context || !user) redirect(appRoutes.login);
  return { db: context.db, user };
}

async function readVocabulary<Row extends { id: string }>(
  db: D1Database, projection: string, condition: string, values: string[],
) {
  const words: Row[] = [];
  const pageSize = workspaceConfig.vocabularyPageSize;
  let cursor = "";
  for (;;) {
    const { results } = await db.prepare(`
      SELECT ${projection}
      FROM vocabulary v JOIN vocabulary_topics t ON t.id = v.topic_id
      WHERE v.is_published = 1 AND (${condition}) AND v.id > ?
      ORDER BY v.id LIMIT ?
    `).bind(...values, cursor, pageSize).all<Row>();
    words.push(...results);
    if (results.length < pageSize) return words;
    cursor = results[results.length - 1].id;
  }
}

export function getVocabularyPreview(db: D1Database) {
  return readVocabulary<VocabularyPreview>(db, "v.id, v.topic_id, t.name AS topic, v.term, v.meaning_vi", "1", []);
}

export function getVocabularySearch(db: D1Database) {
  return readVocabulary<VocabularySearch>(
    db, "v.id, v.headword_id, v.term, v.part_of_speech, v.meaning_vi, t.name AS topic", "1", [],
  );
}

export async function getTopicVocabulary(db: D1Database, topic: string) {
  let decoded = topic;
  try { decoded = decodeURIComponent(topic); } catch { /* Existing links can contain a literal percent. */ }
  const match = await db.prepare(`
    SELECT coalesce(
      (SELECT id FROM vocabulary_topics WHERE id = ?1),
      (SELECT id FROM vocabulary_topics WHERE name = ?2),
      (SELECT id FROM vocabulary_topics WHERE name = ?3),
      (SELECT topic_id FROM vocabulary WHERE is_published = 1 AND topic IN (?2, ?3) ORDER BY id LIMIT 1)
    ) AS id
  `).bind(topic.toLowerCase(), topic, decoded).first<{ id: string | null }>();
  if (!match?.id) return [];
  return readVocabulary<Vocabulary>(db, vocabularyFields, "v.topic_id = ?", [match.id]);
}

export function getWordVocabulary(db: D1Database, id: string) {
  return readVocabulary<Vocabulary>(db, vocabularyFields, `
    v.headword_id = coalesce((SELECT headword_id FROM vocabulary WHERE id = ? AND is_published = 1), ?)
  `, [id, id]);
}

export function getVocabularyByIds(db: D1Database, ids: readonly string[]) {
  return readVocabulary<Vocabulary>(db, vocabularyFields, "v.id IN (SELECT value FROM json_each(?))", [JSON.stringify(ids)]);
}

export function getStudyVocabulary(db: D1Database, userId: string, extraIds: string[] = []) {
  return readVocabulary<Vocabulary>(db, vocabularyFields, `
    v.id IN (
      SELECT word_id FROM user_word_progress WHERE user_id = ?
      UNION SELECT word_id FROM user_review_words WHERE user_id = ?
      UNION SELECT value FROM json_each(?)
    )
  `, [userId, userId, JSON.stringify(extraIds)]);
}

export async function getQuizVocabulary(db: D1Database, words: readonly Vocabulary[]) {
  const headwords = JSON.stringify([...new Set(words.map((word) => word.headword_id).filter(Boolean))]);
  const topics = JSON.stringify([...new Set(words.map((word) => word.topic_id))]);
  const [siblings, { results: distractors }] = await Promise.all([
    readVocabulary<Vocabulary>(db, vocabularyFields, "v.headword_id IN (SELECT value FROM json_each(?))", [headwords]),
    db.prepare(`
      WITH topical AS (
        SELECT id FROM vocabulary WHERE is_published = 1 AND topic_id IN (SELECT value FROM json_each(?1))
        ORDER BY random() LIMIT ?2
      ), general AS (
        SELECT id FROM vocabulary WHERE is_published = 1 ORDER BY random() LIMIT ?2
      )
      SELECT ${vocabularyFields} FROM vocabulary v JOIN vocabulary_topics t ON t.id = v.topic_id
      WHERE v.id IN (SELECT id FROM topical UNION SELECT id FROM general)
    `).bind(topics, studyConfig.distractorSampleSize).all<Vocabulary>(),
  ]);
  return [...new Map([...words, ...siblings, ...distractors].map((word) => [word.id, word])).values()];
}

export async function getProgress(db: D1Database, userId: string, words?: readonly Vocabulary[]) {
  const { results } = await db.prepare(`
    SELECT word_id, user_id, repetitions, interval_days, due_at, correct_count, wrong_count, last_reviewed_at
    FROM user_word_progress
    WHERE user_id = ? AND (? IS NULL OR word_id IN (SELECT value FROM json_each(?)))
    ORDER BY word_id
  `).bind(userId, words ? 1 : null, JSON.stringify(words?.map(({ id }) => id) ?? [])).all<Progress>();
  return results;
}

export async function getReviewWords(db: D1Database, userId: string, words?: readonly Vocabulary[]) {
  const { results } = await db.prepare(`
    SELECT word_id, reason, added_at FROM user_review_words
    WHERE user_id = ? AND (? IS NULL OR word_id IN (SELECT value FROM json_each(?)))
    ORDER BY word_id, reason
  `).bind(userId, words ? 1 : null, JSON.stringify(words?.map(({ id }) => id) ?? [])).all<ReviewWord>();
  return results;
}

export function getTopicSummaries(words: VocabularyPreview[], progress: Progress[]) {
  const learned = new Set(progress.map((item) => item.word_id));
  const topics = new Map<string, TopicSummary>();
  for (const word of words) {
    const topic = topics.get(word.topic_id) ?? { id: word.topic_id, name: word.topic, count: 0, studied: 0, terms: [] };
    topic.count++;
    if (learned.has(word.id)) topic.studied++;
    if (topic.terms.length < 4) topic.terms.push(word.term);
    topics.set(word.topic_id, topic);
  }
  return [...topics.values()].sort((a, b) => a.name.localeCompare(b.name, locales.vietnamese));
}

export function dueWordIds(progress: Progress[], now = Date.now()) {
  return new Set(progress.filter((item) => Date.parse(item.due_at) <= now).map((item) => item.word_id));
}
