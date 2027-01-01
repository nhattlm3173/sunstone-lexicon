import { notFound, redirect } from 'next/navigation';
import { FocusedStudyView } from '@/components/focused-study-view';
import { getQuizSessionOptions } from '@/components/study-session/lib/get-quiz-session-options';
import { studyConfig } from '@/lib/app-config';
import { getViewer } from '@/lib/auth/server';
import {
  getQuizVocabulary,
  getReviewWords,
  getWordVocabulary,
  requireUser,
} from '@/lib/data';
import { privateMetadata } from '@/lib/seo';
import { wordProfileHref } from '@/lib/vocabulary-path';
import { CachedWord } from './components/word-profile';
import { getWordDetails } from './lib/get-word-profile-model';

export const dynamic = 'force-dynamic';

type WordProps = {
  params: Promise<{ wordId: string }>;
  searchParams: Promise<{
    mode?: string | string[];
    sense?: string | string[];
  }>;
};

function findWord(
  words: Awaited<ReturnType<typeof getWordVocabulary>>,
  lookupId: string,
  sense: string | string[] | undefined,
) {
  const siblings = words.filter(({ headword_id }) => headword_id === lookupId);
  return (
    siblings.find(({ id }) => id === sense) ??
    siblings[0] ??
    words.find(({ id }) => id === lookupId)
  );
}

export async function generateMetadata({ params, searchParams }: WordProps) {
  const [{ wordId }, { mode, sense }, { context, user }] = await Promise.all([
    params,
    searchParams,
    getViewer(),
  ]);
  if (!context || !user) return privateMetadata('Chi tiết từ vựng');
  const lookupId = wordId.toLowerCase();
  const word = findWord(
    await getWordVocabulary(context.db, lookupId),
    lookupId,
    sense,
  );
  if (!word) return privateMetadata('Không tìm thấy từ');
  return privateMetadata(
    mode === 'quiz'
      ? `Luyện các nghĩa của ${word.term}`
      : `${word.term} · Nghĩa và ví dụ`,
  );
}

export default async function WordPage({ params, searchParams }: WordProps) {
  const [{ wordId }, { mode, sense }] = await Promise.all([
    params,
    searchParams,
  ]);
  const { db, user } = await requireUser();
  const lookupId = wordId.toLowerCase();
  const words = await getWordVocabulary(db, lookupId);
  const word = findWord(words, lookupId, sense);
  if (!word) notFound();

  const details = getWordDetails(word, words);
  if (mode !== 'quiz')
    return (
      <CachedWord userId={user.id} displayName={user.name} initial={details} />
    );
  const wordHref = wordProfileHref(word);
  if (details.senses.length < 2) redirect(wordHref);
  const sessionWords = details.senses.slice(0, studyConfig.maxAnswersPerRound);
  const [reviewWords, quizWords] = await Promise.all([
    getReviewWords(db, user.id, sessionWords),
    getQuizVocabulary(db, sessionWords),
  ]);
  const marked = new Set(
    reviewWords
      .filter(({ reason }) => reason === 'manual')
      .map(({ word_id }) => word_id),
  );
  return (
    <FocusedStudyView
      backHref={wordHref}
      returnHref={wordHref}
      returnLabel="Về chi tiết từ"
      title={`Luyện các nghĩa của ${word.term}`}
      mode="practice"
      words={sessionWords}
      {...getQuizSessionOptions(quizWords, sessionWords)}
      markedWordIds={sessionWords
        .filter(({ id }) => marked.has(id))
        .map(({ id }) => id)}
    />
  );
}
