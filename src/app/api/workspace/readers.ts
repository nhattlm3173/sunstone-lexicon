import { getHomeStats } from "@/app/_home/lib/get-home-stats";
import { getTopicModel, getTopicWordList } from "@/app/learn/[topic]/lib/get-topic-model";
import { getPracticeModel } from "@/app/practice/lib/get-practice-model";
import { getConfusionPairModel } from "@/app/review/lib/get-confusion-pair-model";
import { getReviewCalendar } from "@/app/review/lib/get-review-calendar";
import { getReviewModel } from "@/app/review/lib/get-review-model";
import { getWordProfileModel } from "@/app/words/[wordId]/lib/get-word-profile-model";
import type { D1Database } from "@cloudflare/workers-types";
import { getProgress, getReviewWords, getStudyVocabulary, getTopicVocabulary, getVocabularyByIds, getVocabularyPreview, getVocabularySearch, getWordVocabulary } from "@/lib/data";
import { getVocabularyConfusions } from "@/lib/vocabulary-confusions";

async function overview(db: D1Database, userId: string) {
  const [words, progress] = await Promise.all([getVocabularyPreview(db), getProgress(db, userId)]);
  return getHomeStats(words, progress);
}

async function topic(db: D1Database, userId: string, id: string) {
  const words = await getTopicVocabulary(db, id);
  const progress = await getProgress(db, userId, words);
  const model = getTopicModel(words, progress, id);
  if (!model) return null;
  return {
    title: model.topic.topic,
    topicHref: model.topicHref,
    studiedCount: model.studiedWords.length,
    words: getTopicWordList(model.topicWords, progress),
  };
}

async function word(db: D1Database, userId: string, id: string) {
  const words = await getWordVocabulary(db, id);
  const selected = words.find((item) => item.id === id);
  if (!selected) return null;
  const [progress, reviewWords] = await Promise.all([getProgress(db, userId, [selected]), getReviewWords(db, userId, [selected])]);
  return getWordProfileModel(selected, words, progress, reviewWords);
}

async function practice(db: D1Database, userId: string) {
  const [words, progress, reviewWords] = await Promise.all([
    getVocabularyPreview(db), getProgress(db, userId), getReviewWords(db, userId),
  ]);
  const { scopes, initialScope } = getPracticeModel(words, progress, reviewWords, {});
  return { scopes, initialScope };
}

async function review(db: D1Database, userId: string) {
  const [words, progress, reviewWords, confusions, count] = await Promise.all([
    getStudyVocabulary(db, userId), getProgress(db, userId), getReviewWords(db, userId),
    getVocabularyConfusions(db, userId),
    db.prepare("SELECT count(*) AS total FROM vocabulary WHERE is_published = 1").first<{ total: number }>(),
  ]);
  const pairWords = confusions.pairs.length
    ? await getVocabularyByIds(db, confusions.pairs.flatMap((pair) => [pair.first_word_id, pair.second_word_id]))
    : [];
  const { learnedWords, dueWords, queuedWords, reasonsByWord } = getReviewModel(words, progress, reviewWords);
  return {
    wordCount: count?.total ?? 0,
    learnedCount: learnedWords.length,
    dueCount: dueWords.length,
    queuedWords,
    reasons: Array.from(reasonsByWord, ([id, reasons]) => [id, [...reasons]] as const),
    calendar: getReviewCalendar(words, progress),
    pairs: getConfusionPairModel(pairWords, confusions.pairs),
    pairsAvailable: confusions.available,
  };
}

export const workspaceReaders = { overview, search: getVocabularySearch, topic, word, practice, review };
export type WorkspaceData = {
  [K in keyof typeof workspaceReaders]: NonNullable<Awaited<ReturnType<typeof workspaceReaders[K]>>>;
};
