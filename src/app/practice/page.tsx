import { appRoutes, studyConfig } from "@/lib/app-config";
import { FocusedStudyView } from "@/components/focused-study-view";
import { getQuizSessionOptions } from "@/components/study-session/lib/get-quiz-session-options";
import { getHeadwordKey, getQuizSenseCandidates } from "@/components/study-session/lib/quiz-question";
import { getProgress, getQuizVocabulary, getReviewWords, getVocabularyByIds, getVocabularyPreview, requireUser } from "@/lib/data";
import { createQuizSeed, shuffleWithSeed } from "@/lib/quiz-shuffle";
import { CachedPractice, PracticeView } from "./components/practice-view";
import { getPracticeModel, type PracticeQuery } from "./lib/get-practice-model";

export const dynamic = "force-dynamic";
export const metadata = { title: "Luyện nhanh" };

export default async function PracticePage({ searchParams }: { searchParams: Promise<PracticeQuery> }) {
  const { db, user } = await requireUser();
  const query = await searchParams;
  if (query.first === undefined && query.second === undefined && query.count === undefined && query.scope === undefined) {
    return <CachedPractice userId={user.id} email={user.email} topic={typeof query.topic === "string" ? query.topic : undefined} />;
  }
  const [words, progress, reviewWords] = await Promise.all([
    getVocabularyPreview(db),
    getProgress(db, user.id),
    getReviewWords(db, user.id),
  ]);
  const model = getPracticeModel(words, progress, reviewWords, query);
  const initialCount = model.count ?? studyConfig.practiceRoundCounts[0];
  const manuallyMarked = new Set(reviewWords.filter(({ reason }) => reason === "manual").map(({ word_id }) => word_id));

  if (model.pair) {
    const fullWords = await getVocabularyByIds(db, model.pair.map(({ id }) => id));
    const first = fullWords.find(({ id }) => id === model.pair?.[0].id);
    const second = fullWords.find(({ id }) => id === model.pair?.[1].id);
    if (!first || !second) return <PracticeView email={user.email} scopes={model.scopes} initialScope={model.initialScope} initialCount={initialCount} pairUnavailable />;
    const quizWords = await getQuizVocabulary(db, [first, second]);
    const title = getHeadwordKey(first.term) === getHeadwordKey(second.term)
      ? `Phân biệt các nghĩa của ${first.term}`
      : `Phân biệt ${first.term} và ${second.term}`;
    return (
      <FocusedStudyView
        key={`${first.id}:${second.id}`} backHref={appRoutes.review} returnHref={appRoutes.review}
        title={title} mode="practice" words={[first, second]}
        senseCandidates={getQuizSenseCandidates(quizWords, [first, second])}
        meanings={[first.meaning_vi, second.meaning_vi]} shuffleSeed={createQuizSeed()}
        markedWordIds={[first.id, second.id].filter((id) => manuallyMarked.has(id))}
      />
    );
  }

  if (!model.pairRequested && model.count && model.requested?.words.length) {
    const scope = model.requested;
    const selected = shuffleWithSeed(scope.words, createQuizSeed()).slice(0, model.count);
    const fullWords = await getVocabularyByIds(db, selected.map(({ id }) => id));
    const byId = new Map(fullWords.map((word) => [word.id, word]));
    const sessionWords = selected.flatMap(({ id }) => byId.get(id) ?? []);
    const quizWords = await getQuizVocabulary(db, sessionWords);
    const backHref = scope.kind === "topic" ? `${appRoutes.practice}?topic=${scope.id}` : appRoutes.practice;
    return (
      <FocusedStudyView
        key={`${scope.id}:${model.count}`} backHref={backHref} returnHref={backHref} returnLabel="Về Luyện nhanh"
        title={scope.kind === "topic" ? scope.name : "Luyện nhanh"} mode="practice" words={sessionWords}
        {...getQuizSessionOptions(quizWords, sessionWords)}
        markedWordIds={sessionWords.filter((word) => manuallyMarked.has(word.id)).map((word) => word.id)}
      />
    );
  }

  return (
    <PracticeView
      email={user.email} scopes={model.scopes} initialScope={model.initialScope}
      initialCount={initialCount} pairUnavailable={model.pairRequested}
    />
  );
}
