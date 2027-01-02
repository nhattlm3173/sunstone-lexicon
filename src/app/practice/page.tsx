import { appRoutes, studyConfig } from '@/lib/app-config';
import { cache } from 'react';
import { FocusedStudyView } from '@/components/focused-study-view';
import { getQuizSessionOptions } from '@/components/study-session/lib/get-quiz-session-options';
import {
  getHeadwordKey,
  getQuizSenseCandidates,
} from '@/components/study-session/lib/quiz-question';
import {
  getProgress,
  getQuizVocabulary,
  getReviewWords,
  getTopicIdentity,
  getVocabularyByIds,
  getVocabularyPreview,
  requireUser,
} from '@/lib/data';
import { getViewer } from '@/lib/auth/server';
import { privateMetadata } from '@/lib/seo';
import { createQuizSeed, shuffleWithSeed } from '@/lib/quiz-shuffle';
import { CachedPractice, PracticeView } from './components/practice-view';
import { getPracticeModel, type PracticeQuery } from './lib/get-practice-model';

export const dynamic = 'force-dynamic';

type PracticeProps = { searchParams: Promise<PracticeQuery> };
type StudyDatabase = Awaited<ReturnType<typeof requireUser>>['db'];

function isPracticeSetup({ first, second, count, scope }: PracticeQuery) {
  return (
    first === undefined &&
    second === undefined &&
    count === undefined &&
    scope === undefined
  );
}

const getPracticeData = cache(
  async (db: StudyDatabase, userId: string, query: PracticeQuery) => {
    const [words, progress, reviewWords] = await Promise.all([
      getVocabularyPreview(db),
      getProgress(db, userId),
      getReviewWords(db, userId),
    ]);
    return {
      model: getPracticeModel(words, progress, reviewWords, query),
      reviewWords,
    };
  },
);

function pairTitle(first: string, second: string) {
  return getHeadwordKey(first) === getHeadwordKey(second)
    ? `Phân biệt các nghĩa của ${first}`
    : `Phân biệt ${first} và ${second}`;
}

export async function generateMetadata({ searchParams }: PracticeProps) {
  const [query, { context, user }] = await Promise.all([
    searchParams,
    getViewer(),
  ]);
  const fallback = privateMetadata('Luyện nhanh từ vựng TOEIC');
  if (!context || !user) return fallback;
  if (isPracticeSetup(query)) {
    const topic =
      typeof query.topic === 'string'
        ? await getTopicIdentity(context.db, query.topic)
        : null;
    return topic ? privateMetadata(`Luyện nhanh · ${topic.name}`) : fallback;
  }
  const { model } = await getPracticeData(context.db, user.id, query);
  if (model.pair)
    return privateMetadata(pairTitle(model.pair[0].term, model.pair[1].term));
  return model.requested?.kind === 'topic'
    ? privateMetadata(`Luyện nhanh · ${model.requested.name}`)
    : fallback;
}

export default async function PracticePage({ searchParams }: PracticeProps) {
  const { db, user } = await requireUser();
  const query = await searchParams;
  if (isPracticeSetup(query)) {
    return (
      <CachedPractice
        userId={user.id}
        displayName={user.name}
        topic={typeof query.topic === 'string' ? query.topic : undefined}
      />
    );
  }
  const { model, reviewWords } = await getPracticeData(db, user.id, query);
  const initialCount = model.count ?? studyConfig.practiceRoundCounts[0];
  const initialScope =
    model.scopes.find(({ id }) => id === model.initialScope) ?? model.scopes[0];
  const canPractice = model.scopes.some(({ count }) => count > 0);
  const manuallyMarked = new Set(
    reviewWords
      .filter(({ reason }) => reason === 'manual')
      .map(({ word_id }) => word_id),
  );

  if (model.pair) {
    const fullWords = await getVocabularyByIds(
      db,
      model.pair.map(({ id }) => id),
    );
    const first = fullWords.find(({ id }) => id === model.pair?.[0].id);
    const second = fullWords.find(({ id }) => id === model.pair?.[1].id);
    if (!first || !second)
      return (
        <PracticeView
          userId={user.id}
          displayName={user.name}
          initialScope={initialScope}
          canPractice={canPractice}
          initialCount={initialCount}
          pairUnavailable
        />
      );
    const quizWords = await getQuizVocabulary(db, [first, second]);
    return (
      <FocusedStudyView
        key={`${first.id}:${second.id}`}
        backHref={appRoutes.review}
        returnHref={appRoutes.review}
        title={pairTitle(first.term, second.term)}
        mode="practice"
        words={[first, second]}
        senseCandidates={getQuizSenseCandidates(quizWords, [first, second])}
        meanings={[first.meaning_vi, second.meaning_vi]}
        shuffleSeed={createQuizSeed()}
        markedWordIds={[first.id, second.id].filter((id) =>
          manuallyMarked.has(id),
        )}
      />
    );
  }

  if (!model.pairRequested && model.count && model.requested?.words.length) {
    const scope = model.requested;
    const selected = shuffleWithSeed(scope.words, createQuizSeed()).slice(
      0,
      model.count,
    );
    const fullWords = await getVocabularyByIds(
      db,
      selected.map(({ id }) => id),
    );
    const byId = new Map(fullWords.map((word) => [word.id, word]));
    const sessionWords = selected.flatMap(({ id }) => byId.get(id) ?? []);
    const quizWords = await getQuizVocabulary(db, sessionWords);
    const backHref =
      scope.kind === 'topic'
        ? `${appRoutes.practice}?topic=${scope.id}`
        : appRoutes.practice;
    return (
      <FocusedStudyView
        key={`${scope.id}:${model.count}`}
        backHref={backHref}
        returnHref={backHref}
        returnLabel="Về Luyện nhanh"
        title={scope.kind === 'topic' ? scope.name : 'Luyện nhanh'}
        mode="practice"
        words={sessionWords}
        {...getQuizSessionOptions(quizWords, sessionWords)}
        markedWordIds={sessionWords
          .filter((word) => manuallyMarked.has(word.id))
          .map((word) => word.id)}
      />
    );
  }

  return (
    <PracticeView
      userId={user.id}
      displayName={user.name}
      initialScope={initialScope}
      canPractice={canPractice}
      initialCount={initialCount}
      pairUnavailable={model.pairRequested}
    />
  );
}
