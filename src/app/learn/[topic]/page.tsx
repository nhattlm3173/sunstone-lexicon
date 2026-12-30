import { notFound, redirect } from "next/navigation";
import { FocusedStudyView } from "@/components/focused-study-view";
import { getQuizSessionOptions } from "@/components/study-session/lib/get-quiz-session-options";
import { CachedTopic } from "./components/topic-overview";
import { getTopicModel } from "./lib/get-topic-model";
import { getProgress, getQuizVocabulary, getReviewWords, getTopicVocabulary, requireUser } from "@/lib/data";
import { createQuizSeed, shuffleWithSeed } from "@/lib/quiz-shuffle";
import { isTopicStudyMode, studyConfig, topicStudyModes, uuidPattern } from "@/lib/app-config";
import { topicHref } from "@/lib/vocabulary-path";

export const dynamic = "force-dynamic";

export default async function LearnPage({ params, searchParams }: {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const [{ topic: topicParam }, { mode: modeParam }] = await Promise.all([params, searchParams]);
  const mode = isTopicStudyMode(modeParam) ? modeParam : undefined;
  const { db, user } = await requireUser();
  if (modeParam === undefined && topicParam === topicParam.toLowerCase() && uuidPattern.test(topicParam)) {
    return <CachedTopic userId={user.id} email={user.email} topicId={topicParam} />;
  }
  const words = await getTopicVocabulary(db, topicParam);
  const progress = await getProgress(db, user.id, words);

  const topicModel = getTopicModel(words, progress, topicParam);
  if (!topicModel) notFound();
  const { topic, topicHref: backHref, topicWords, learned, studiedWords } = topicModel;
  if (topicParam !== topic.topic_id) redirect(topicHref(topic.topic_id, mode));
  if (modeParam !== undefined && !mode) redirect(backHref);

  if (mode) {
    const seed = createQuizSeed();
    const sessionWords = mode === "new" ? topicWords.filter((word) => !learned.has(word.id)).slice(0, studyConfig.newWordsPerRound) :
      mode === "quiz" && studiedWords.length > studyConfig.maxAnswersPerRound
        ? shuffleWithSeed(studiedWords, seed).slice(0, studyConfig.maxAnswersPerRound)
        : studiedWords;
    if (!sessionWords.length) redirect(backHref);
    const sessionWordIds = new Set(sessionWords.map((word) => word.id));
    const [reviewWords, quizWords] = await Promise.all([
      getReviewWords(db, user.id, sessionWords),
      mode === "cards" ? [] : getQuizVocabulary(db, sessionWords),
    ]);
    const markedWordIds = reviewWords
      .filter(({ word_id, reason }) => reason === "manual" && sessionWordIds.has(word_id))
      .map(({ word_id }) => word_id);

    return (
        <FocusedStudyView backHref={backHref}
          key={`${topic.topic_id}:${mode}`}
          title={topic.topic}
          words={sessionWords}
          {...getQuizSessionOptions(quizWords, sessionWords, seed)}
          mode={topicStudyModes[mode]}
          markedWordIds={markedWordIds}
          returnHref={backHref}
        />
    );
  }

  return <CachedTopic userId={user.id} email={user.email} topicId={topic.topic_id} />;
}
