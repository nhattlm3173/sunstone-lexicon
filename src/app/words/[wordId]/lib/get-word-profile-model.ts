import { getStudyNotes } from '@/lib/public-vocabulary';
import { locales } from '@/lib/app-config';
import { getHeadwordKey } from '@/components/study-session/lib/quiz-question';
import { dueWordIds } from '@/lib/data';
import type { Progress, ReviewWord, Vocabulary } from '@/lib/types';

const vietnamDateTime = new Intl.DateTimeFormat(locales.vietnameseFormat, {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: locales.learnerTimeZone,
});

function getSourceLink(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function getWordDetails(word: Vocabulary, words: Vocabulary[]) {
  const headword = getHeadwordKey(word.term);
  const senseKey = ({ part_of_speech, meaning_vi }: Vocabulary) =>
    `${getHeadwordKey(part_of_speech)}:${getHeadwordKey(meaning_vi)}`;
  const senses = new Map([[senseKey(word), word]]);
  for (const other of words) {
    const sameHeadword =
      word.headword_id && other.headword_id
        ? word.headword_id === other.headword_id
        : getHeadwordKey(other.term) === headword;
    if (!sameHeadword) continue;
    const key = senseKey(other);
    if (!senses.has(key)) senses.set(key, other);
  }

  const { note, ipa, extraExample } = getStudyNotes(word);
  return {
    word: { ...word, ipa: word.ipa || ipa || null },
    note,
    extraExample,
    senses: [...senses.values()],
    sourceLink: getSourceLink(word.source_url),
  };
}

export function getWordProfileModel(
  word: Vocabulary,
  words: Vocabulary[],
  progress: Progress[],
  reviewWords: ReviewWord[],
) {
  const stats = progress.find(({ word_id }) => word_id === word.id);
  const dueTime = stats ? Date.parse(stats.due_at) : NaN;
  const dueText = Number.isFinite(dueTime)
    ? vietnamDateTime.format(dueTime)
    : null;
  const reasons = new Set(
    reviewWords
      .filter(({ word_id }) => word_id === word.id)
      .map(({ reason }) => reason),
  );

  return {
    ...getWordDetails(word, words),
    stats,
    dueText,
    isDue: Boolean(stats && dueWordIds([stats]).has(word.id)),
    marked: reasons.has('manual'),
    answeredIncorrectly: reasons.has('incorrect'),
  };
}
