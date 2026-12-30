import { notFound, redirect } from "next/navigation";
import { FocusedStudyView } from "@/components/focused-study-view";
import { getQuizSessionOptions } from "@/components/study-session/lib/get-quiz-session-options";
import { CachedTopic } from "./components/topic-overview";
import { getTopicModel } from "./lib/get-topic-model";
import { getProgress, getReviewWords, getVocabulary, requireUser } from "@/lib/data";
import { createQuizSeed, shuffleWithSeed } from "@/lib/quiz-shuffle";

export const dynamic = "force-dynamic";

const sessionModes = { new: "learn", cards: "cards", quiz: "practice" } as const;

export default async function LearnPage({ params, searchParams }: {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const [{ topic: topicParam }, { mode: modeParam }] = await Promise.all([params, searchParams]);
  const mode = modeParam === "new" || modeParam === "cards" || modeParam === "quiz" ? modeParam : undefined;
  const { supabase, user } = await requireUser();
  if (modeParam === undefined && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(topicParam)) {
    return <CachedTopic userId={user.id} email={user.email} topicId={topicParam} />;
  }
  const [words, progress] = await Promise.all([getVocabulary(supabase), getProgress(supabase, user.id)]);

  const topicModel = getTopicModel(words, progress, topicParam);
  if (!topicModel) notFound();
  const { topic, topicHref, topicWords, learned, studiedWords } = topicModel;
  if (topicParam !== topic.topic_id) redirect(mode ? `${topicHref}?mode=${mode}` : topicHref);
  if (modeParam !== undefined && !mode) redirect(topicHref);

  if (mode) {
    const seed = createQuizSeed();
    const sessionWords = mode === "new" ? topicWords.filter((word) => !learned.has(word.id)).slice(0, 10) :
      mode === "quiz" && studiedWords.length > 500 ? shuffleWithSeed(studiedWords, seed).slice(0, 500) : studiedWords;
    if (!sessionWords.length) redirect(topicHref);
    const sessionWordIds = new Set(sessionWords.map((word) => word.id));
    const reviewWords = await getReviewWords(supabase, user.id);
    const markedWordIds = reviewWords
      .filter(({ word_id, reason }) => reason === "manual" && sessionWordIds.has(word_id))
      .map(({ word_id }) => word_id);

    return (
        <FocusedStudyView backHref={topicHref}
          key={`${topic.topic_id}:${mode}`}
          title={topic.topic}
          words={sessionWords}
          {...getQuizSessionOptions(words, sessionWords, seed)}
          mode={sessionModes[mode]}
          markedWordIds={markedWordIds}
          returnHref={topicHref}
        />
    );
  }

  return <CachedTopic userId={user.id} email={user.email} topicId={topic.topic_id} />;
}
