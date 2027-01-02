import { locales, parsePracticeRoundCount } from '@/lib/app-config';
import type { Progress, ReviewWord } from '@/lib/types';
import type { VocabularyPreview } from '@/lib/data';

type QueryValue = string | string[] | undefined;

export type PracticeQuery = {
  scope?: QueryValue;
  count?: QueryValue;
  topic?: QueryValue;
  first?: QueryValue;
  second?: QueryValue;
};

export type PracticeScope = {
  id: string;
  name: string;
  count: number;
  kind: 'learned' | 'difficult' | 'topic';
};

export function getPracticeModel<Word extends VocabularyPreview>(
  words: Word[],
  progress: Progress[],
  reviewWords: ReviewWord[],
  query: PracticeQuery,
) {
  const learnedIds = new Set(progress.map((row) => row.word_id));
  const difficultIds = new Set(reviewWords.map((row) => row.word_id));
  const learned = words.filter((word) => learnedIds.has(word.id));
  const topics = new Map<string, { name: string; words: Word[] }>();
  for (const word of words) {
    let topic = topics.get(word.topic_id);
    if (!topic) {
      topic = { name: word.topic, words: [] };
      topics.set(word.topic_id, topic);
    }
    if (learnedIds.has(word.id)) topic.words.push(word);
  }

  const candidates = [
    {
      id: 'learned',
      name: 'Tất cả từ đã học',
      kind: 'learned' as const,
      words: learned,
    },
    {
      id: 'difficult',
      name: 'Từ cần ôn lại',
      kind: 'difficult' as const,
      words: words.filter((word) => difficultIds.has(word.id)),
    },
    ...[...topics.entries()]
      .sort(([, a], [, b]) => a.name.localeCompare(b.name, locales.vietnamese))
      .map(([id, topic]) => ({ id, kind: 'topic' as const, ...topic })),
  ];
  const scopes: PracticeScope[] = candidates.map(({ words, ...scope }) => ({
    ...scope,
    count: words.length,
  }));
  const requested = candidates.find(({ id }) => id === query.scope);
  const preset = scopes.find(
    ({ id, kind }) => kind === 'topic' && id === query.topic,
  );
  const initialScope =
    requested?.id ??
    preset?.id ??
    scopes.find(({ count }) => count > 0)?.id ??
    'learned';
  const count = parsePracticeRoundCount(query.count);
  const pairRequested = query.first !== undefined || query.second !== undefined;
  const first = words.find((word) => word.id === query.first);
  const second = words.find((word) => word.id === query.second);
  const pair =
    first &&
    second &&
    first.id !== second.id &&
    first.meaning_vi !== second.meaning_vi
      ? ([first, second] as const)
      : null;

  return { scopes, initialScope, count, requested, pairRequested, pair };
}
