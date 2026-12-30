import { getHomeStats } from "@/app/_home/lib/get-home-stats";
import { getTopicModel, getTopicWordList } from "@/app/learn/[topic]/lib/get-topic-model";
import { getPracticeModel } from "@/app/practice/lib/get-practice-model";
import { getConfusionPairModel } from "@/app/review/lib/get-confusion-pair-model";
import { getReviewCalendar } from "@/app/review/lib/get-review-calendar";
import { getReviewModel } from "@/app/review/lib/get-review-model";
import { getWordProfileModel } from "@/app/words/[wordId]/lib/get-word-profile-model";
import { getProgress, getReviewWords, getVocabulary } from "@/lib/data";
import type { createClient } from "@/lib/supabase/server";
import { getVocabularyConfusions } from "@/lib/vocabulary-confusions";

type Client = Awaited<ReturnType<typeof createClient>>;

async function overview(client: Client, userId: string) {
  const [words, progress] = await Promise.all([getVocabulary(client), getProgress(client, userId)]);
  return getHomeStats(words, progress);
}

async function search(client: Client) {
  const words = await getVocabulary(client);
  return words.map(({ id, headword_id, term, part_of_speech, meaning_vi, topic }) =>
    ({ id, headword_id, term, part_of_speech, meaning_vi, topic }));
}

async function topic(client: Client, userId: string, id: string) {
  const [words, progress] = await Promise.all([getVocabulary(client), getProgress(client, userId)]);
  const model = getTopicModel(words, progress, id);
  if (!model) return null;
  return {
    title: model.topic.topic,
    topicHref: model.topicHref,
    studiedCount: model.studiedWords.length,
    words: getTopicWordList(model.topicWords, progress),
  };
}

function studyData(client: Client, userId: string) {
  return Promise.all([getVocabulary(client), getProgress(client, userId), getReviewWords(client, userId)]);
}

async function word(client: Client, userId: string, id: string) {
  const [words, progress, reviewWords] = await studyData(client, userId);
  const selected = words.find((item) => item.id === id);
  return selected ? getWordProfileModel(selected, words, progress, reviewWords) : null;
}

async function practice(client: Client, userId: string) {
  const [words, progress, reviewWords] = await studyData(client, userId);
  const { scopes, initialScope } = getPracticeModel(words, progress, reviewWords, {});
  return { scopes, initialScope };
}

async function review(client: Client, userId: string) {
  const [[words, progress, reviewWords], confusions] = await Promise.all([
    studyData(client, userId), getVocabularyConfusions(client),
  ]);
  const { learnedWords, dueWords, queuedWords, reasonsByWord } = getReviewModel(words, progress, reviewWords);
  return {
    wordCount: words.length,
    learnedCount: learnedWords.length,
    dueCount: dueWords.length,
    queuedWords,
    reasons: Array.from(reasonsByWord, ([id, reasons]) => [id, [...reasons]] as const),
    calendar: getReviewCalendar(words, progress),
    pairs: getConfusionPairModel(words, confusions.pairs),
    pairsAvailable: confusions.available,
  };
}

export const workspaceReaders = { overview, search, topic, word, practice, review };
export type WorkspaceData = {
  [K in keyof typeof workspaceReaders]: NonNullable<Awaited<ReturnType<typeof workspaceReaders[K]>>>;
};
