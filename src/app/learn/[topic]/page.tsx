import { notFound, redirect } from "next/navigation";
import { FocusedStudyView } from "@/components/focused-study-view";
import { TopicOverview } from "./components/topic-overview";
import { getTopicModel, getTopicWordList } from "./lib/get-topic-model";
import { getProgress, getReviewWords, getVocabulary, requireUser } from "@/lib/data";
import { createQuizSeed } from "@/lib/quiz-shuffle";

export const dynamic = "force-dynamic";

const sessionModes = { new: "learn", cards: "cards", quiz: "practice" } as const;

export default async function LearnPage({ params, searchParams }: {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const [{ topic: topicParam }, { mode: modeParam }] = await Promise.all([params, searchParams]);
  const mode = modeParam === "new" || modeParam === "cards" || modeParam === "quiz" ? modeParam : undefined;
  const { supabase, user } = await requireUser();
  const [words, progress] = await Promise.all([getVocabulary(supabase), getProgress(supabase, user.id)]);

  const topicModel = getTopicModel(words, progress, topicParam);
  if (!topicModel) notFound();
  const { topic, topicHref, topicWords, learned, studiedWords } = topicModel;
  if (topicParam !== topic.topic_id) redirect(mode ? `${topicHref}?mode=${mode}` : topicHref);
  if (modeParam !== undefined && !mode) redirect(topicHref);

  if (mode) {
    const sessionWords = mode === "new" ? topicWords.filter((word) => !learned.has(word.id)).slice(0, 10) : studiedWords;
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
          meanings={[...new Set(words.map((word) => word.meaning_vi))]}
          shuffleSeed={createQuizSeed()}
          mode={sessionModes[mode]}
          markedWordIds={markedWordIds}
          returnHref={topicHref}
        />
    );
  }

  return (
    <TopicOverview
      email={user.email}
      title={topic.topic}
      studiedCount={studiedWords.length}
      words={getTopicWordList(topicWords, progress)}
      topicHref={topicHref}
    />
  );
}
