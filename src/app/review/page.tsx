import { redirect } from "next/navigation";
import { FocusedStudyView } from "@/components/focused-study-view";
import { ReviewOverview } from "./components/review-overview";
import { getConfusionPairModel } from "./lib/get-confusion-pair-model";
import { getReviewCalendar } from "./lib/get-review-calendar";
import { getReviewModel } from "./lib/get-review-model";
import { getProgress, getReviewWords, getVocabulary, requireUser } from "@/lib/data";
import { createQuizSeed } from "@/lib/quiz-shuffle";
import { getVocabularyConfusions } from "@/lib/vocabulary-confusions";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[]; topic?: string | string[] }>;
}) {
  const query = await searchParams;
  const { supabase, user } = await requireUser();
  const [words, progress, reviewWords] = await Promise.all([
    getVocabulary(supabase),
    getProgress(supabase, user.id),
    getReviewWords(supabase, user.id),
  ]);

  const mode = query.mode === "scheduled" || query.mode === "queue" || query.mode === "practice" ? query.mode : undefined;
  if (mode === "practice" && typeof query.topic === "string") {
    const topic = words.find((word) => word.topic_id === query.topic || word.topic === query.topic || word.legacy_topic === query.topic);
    if (topic) redirect(`/learn/${topic.topic_id}?mode=quiz`);
    redirect("/review?mode=practice");
  }

  const { lastReviewed, learnedWords, dueWords, reasonsByWord, queuedWords } = getReviewModel(words, progress, reviewWords);

  if (mode) {
    const sessionWords = {
      scheduled: dueWords.slice(0, 20),
      queue: queuedWords,
      practice: learnedWords
        .sort((a, b) => (lastReviewed.get(b.id) ?? 0) - (lastReviewed.get(a.id) ?? 0))
        .slice(0, 20),
    }[mode];
    if (!sessionWords.length) redirect("/review");
    const title = {
      scheduled: "Ôn theo lịch",
      queue: "Từ cần ôn lại",
      practice: "Ôn các từ đã học",
    }[mode];
    return (
      <FocusedStudyView backHref="/review"
          key={mode}
          title={title}
          mode={mode === "scheduled" ? "review" : mode}
          words={sessionWords}
          meanings={[...new Set(words.map((word) => word.meaning_vi))]}
          shuffleSeed={createQuizSeed()}
          markedWordIds={sessionWords.filter((word) => reasonsByWord.get(word.id)?.has("manual")).map((word) => word.id)}
          returnHref="/review"
        />
    );
  }

  const confusions = await getVocabularyConfusions(supabase);
  return (
    <ReviewOverview
      email={user.email}
      wordCount={words.length}
      learnedCount={learnedWords.length}
      dueCount={dueWords.length}
      queuedWords={queuedWords}
      reasonsByWord={reasonsByWord}
      calendar={getReviewCalendar(words, progress)}
      pairs={getConfusionPairModel(words, confusions.pairs)}
      pairsAvailable={confusions.available}
    />
  );
}
