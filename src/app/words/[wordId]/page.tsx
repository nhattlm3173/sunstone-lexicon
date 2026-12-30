import { notFound, redirect } from "next/navigation";
import { FocusedStudyView } from "@/components/focused-study-view";
import { getQuizSessionOptions } from "@/components/study-session/lib/get-quiz-session-options";
import { studyConfig } from "@/lib/app-config";
import { getQuizVocabulary, getReviewWords, getWordVocabulary, requireUser } from "@/lib/data";
import { wordProfileHref } from "@/lib/vocabulary-path";
import { CachedWord } from "./components/word-profile";
import { getWordDetails } from "./lib/get-word-profile-model";

export const dynamic = "force-dynamic";

export default async function WordPage({ params, searchParams }: {
  params: Promise<{ wordId: string }>;
  searchParams: Promise<{ mode?: string | string[]; sense?: string | string[] }>;
}) {
  const [{ wordId }, { mode, sense }] = await Promise.all([params, searchParams]);
  const { db, user } = await requireUser();
  const lookupId = wordId.toLowerCase();
  const words = await getWordVocabulary(db, lookupId);
  const siblings = words.filter(({ headword_id }) => headword_id === lookupId);
  const word = siblings.find(({ id }) => id === sense) ?? siblings[0] ?? words.find(({ id }) => id === lookupId);
  if (!word) notFound();

  const details = getWordDetails(word, words);
  if (mode !== "quiz") return <CachedWord userId={user.id} email={user.email} initial={details} />;
  const wordHref = wordProfileHref(word);
  if (details.senses.length < 2) redirect(wordHref);
  const sessionWords = details.senses.slice(0, studyConfig.maxAnswersPerRound);
  const [reviewWords, quizWords] = await Promise.all([
    getReviewWords(db, user.id, sessionWords), getQuizVocabulary(db, sessionWords),
  ]);
  const marked = new Set(reviewWords.filter(({ reason }) => reason === "manual").map(({ word_id }) => word_id));
  return (
    <FocusedStudyView
      backHref={wordHref} returnHref={wordHref} returnLabel="Về chi tiết từ"
      title={`Luyện các nghĩa của ${word.term}`} mode="practice"
      words={sessionWords} {...getQuizSessionOptions(quizWords, sessionWords)}
      markedWordIds={sessionWords.filter(({ id }) => marked.has(id)).map(({ id }) => id)}
    />
  );
}
