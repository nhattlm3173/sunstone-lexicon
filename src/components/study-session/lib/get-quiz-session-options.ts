import { getQuizSenseCandidates } from '@/components/study-session/lib/quiz-question';
import { studyConfig } from '@/lib/app-config';
import { createQuizSeed, shuffleWithSeed } from '@/lib/quiz-shuffle';
import type { Vocabulary } from '@/lib/types';

export function getQuizSessionOptions(
  catalog: readonly Vocabulary[],
  words: readonly Vocabulary[],
  shuffleSeed = createQuizSeed(),
) {
  const senseCandidates = getQuizSenseCandidates(catalog, words);
  const topicIds = new Set(words.map(({ topic_id }) => topic_id));
  const meanings = new Set(senseCandidates.map(({ meaning_vi }) => meaning_vi));
  const topical = new Set(
    catalog
      .filter(({ topic_id }) => topicIds.has(topic_id))
      .map(({ meaning_vi }) => meaning_vi),
  );

  for (const meaning of shuffleWithSeed([...topical], shuffleSeed).slice(
    0,
    studyConfig.distractorSampleSize,
  ))
    meanings.add(meaning);
  const extra = new Set(catalog.map(({ meaning_vi }) => meaning_vi));
  for (const meaning of shuffleWithSeed([...extra], shuffleSeed).slice(
    0,
    studyConfig.distractorSampleSize,
  ))
    meanings.add(meaning);

  return { senseCandidates, meanings: [...meanings], shuffleSeed };
}
