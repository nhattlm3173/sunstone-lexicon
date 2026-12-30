import { FocusedStudyView } from "@/components/focused-study-view";
import { getQuizSessionOptions } from "@/components/study-session/lib/get-quiz-session-options";
import { getHeadwordKey, getQuizSenseCandidates } from "@/components/study-session/lib/quiz-question";
import { getProgress, getReviewWords, getVocabulary, requireUser } from "@/lib/data";
import { createQuizSeed, shuffleWithSeed } from "@/lib/quiz-shuffle";
import { CachedPractice, PracticeView } from "./components/practice-view";
import { getPracticeModel, type PracticeQuery } from "./lib/get-practice-model";

export const dynamic = "force-dynamic";
export const metadata = { title: "Luyện nhanh" };

export default async function PracticePage({ searchParams }: { searchParams: Promise<PracticeQuery> }) {
  const { supabase, user } = await requireUser();
  const query = await searchParams;
  if (query.first === undefined && query.second === undefined && query.count === undefined && query.scope === undefined) {
    return <CachedPractice userId={user.id} email={user.email} topic={typeof query.topic === "string" ? query.topic : undefined} />;
  }
  const [words, progress, reviewWords] = await Promise.all([
    getVocabulary(supabase),
    getProgress(supabase, user.id),
    getReviewWords(supabase, user.id),
  ]);
  const model = getPracticeModel(words, progress, reviewWords, query);
  const manuallyMarked = new Set(reviewWords.filter(({ reason }) => reason === "manual").map(({ word_id }) => word_id));

  if (model.pair) {
    const [first, second] = model.pair;
    const title = getHeadwordKey(first.term) === getHeadwordKey(second.term)
      ? `Phân biệt các nghĩa của ${first.term}`
      : `Phân biệt ${first.term} và ${second.term}`;
    return (
      <FocusedStudyView
        key={`${first.id}:${second.id}`} backHref="/review" returnHref="/review"
        title={title} mode="practice" words={[first, second]}
        senseCandidates={getQuizSenseCandidates(words, [first, second])}
        meanings={[first.meaning_vi, second.meaning_vi]} shuffleSeed={createQuizSeed()}
        markedWordIds={[first.id, second.id].filter((id) => manuallyMarked.has(id))}
      />
    );
  }

  if (!model.pairRequested && model.count && model.requested?.words.length) {
    const scope = model.requested;
    const sessionWords = shuffleWithSeed(scope.words, createQuizSeed()).slice(0, model.count);
    const backHref = scope.kind === "topic" ? `/practice?topic=${scope.id}` : "/practice";
    return (
      <FocusedStudyView
        key={`${scope.id}:${model.count}`} backHref={backHref} returnHref={backHref} returnLabel="Về Luyện nhanh"
        title={scope.kind === "topic" ? scope.name : "Luyện nhanh"} mode="practice" words={sessionWords}
        {...getQuizSessionOptions(words, sessionWords)}
        markedWordIds={sessionWords.filter((word) => manuallyMarked.has(word.id)).map((word) => word.id)}
      />
    );
  }

  return (
    <PracticeView
      email={user.email} scopes={model.scopes} initialScope={model.initialScope}
      initialCount={model.count ?? 5} pairUnavailable={model.pairRequested}
    />
  );
}
