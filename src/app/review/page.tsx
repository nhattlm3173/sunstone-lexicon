import {
  appRoutes,
  reviewHref,
  reviewModes,
  studyConfig,
} from '@/lib/app-config';
import { redirect } from 'next/navigation';
import { FocusedStudyView } from '@/components/focused-study-view';
import { getQuizSessionOptions } from '@/components/study-session/lib/get-quiz-session-options';
import { CachedReview } from './components/review-overview';
import { getReviewModel } from './lib/get-review-model';
import {
  getFilteredReviewVocabulary,
  getProgress,
  getQuizVocabulary,
  getReviewWords,
  getStudyVocabulary,
  getTopicVocabulary,
  requireUser,
} from '@/lib/data';
import { catalogRequest } from '@/lib/catalog-pagination';
import { normalizeSearch } from '@/lib/vocabulary-search';
import { createQuizSeed, shuffleWithSeed } from '@/lib/quiz-shuffle';
import { topicHref } from '@/lib/vocabulary-path';
import { privateMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

type ReviewProps = {
  searchParams: Promise<{
    mode?: string | string[];
    topic?: string | string[];
    q?: string | string[];
  }>;
};

const reviewTitles = {
  scheduled: 'Ôn theo lịch',
  queue: 'Từ cần ôn lại',
  practice: 'Ôn các từ đã học',
};

export async function generateMetadata({ searchParams }: ReviewProps) {
  const { mode } = await searchParams;
  const selected = reviewModes.find((candidate) => candidate === mode);
  return privateMetadata(selected ? reviewTitles[selected] : 'Lịch ôn từ vựng');
}

export default async function ReviewPage({ searchParams }: ReviewProps) {
  const query = await searchParams;
  const { db, user } = await requireUser();
  const mode = reviewModes.find((candidate) => candidate === query.mode);
  if (!mode) return <CachedReview userId={user.id} displayName={user.name} />;
  if (mode === 'practice' && typeof query.topic === 'string') {
    const [topic] = await getTopicVocabulary(db, query.topic);
    if (topic) redirect(topicHref(topic.topic_id, 'quiz'));
    redirect(reviewHref('practice'));
  }

  const filter = catalogRequest.shape.q.safeParse(
    mode === 'queue' ? query.q : undefined,
  );
  if (!filter.success) redirect(appRoutes.review);
  const search = normalizeSearch(filter.data);
  const [words, progress, reviewWords] = await Promise.all([
    search
      ? getFilteredReviewVocabulary(db, user.id, search)
      : getStudyVocabulary(db, user.id),
    getProgress(db, user.id),
    getReviewWords(db, user.id),
  ]);
  const { lastReviewed, learnedWords, dueWords, reasonsByWord, queuedWords } =
    getReviewModel(words, progress, reviewWords);
  const seed = createQuizSeed();
  const sessionWords = {
    scheduled: dueWords.slice(0, studyConfig.scheduledWordsPerRound),
    queue:
      queuedWords.length > studyConfig.maxAnswersPerRound
        ? shuffleWithSeed(queuedWords, seed).slice(
            0,
            studyConfig.maxAnswersPerRound,
          )
        : queuedWords,
    practice: learnedWords
      .sort(
        (a, b) => (lastReviewed.get(b.id) ?? 0) - (lastReviewed.get(a.id) ?? 0),
      )
      .slice(0, studyConfig.recentWordsPerRound),
  }[mode];
  if (!sessionWords.length) redirect(appRoutes.review);
  const quizWords = await getQuizVocabulary(db, sessionWords);
  return (
    <FocusedStudyView
      backHref={appRoutes.review}
      key={`${mode}:${search}`}
      title={reviewTitles[mode]}
      mode={mode === 'scheduled' ? 'review' : mode}
      words={sessionWords}
      {...getQuizSessionOptions(quizWords, sessionWords, seed)}
      markedWordIds={sessionWords
        .filter((word) => reasonsByWord.get(word.id)?.has('manual'))
        .map((word) => word.id)}
      returnHref={appRoutes.review}
    />
  );
}
