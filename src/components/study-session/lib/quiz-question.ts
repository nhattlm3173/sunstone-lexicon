import { shuffleWithSeed } from '@/lib/quiz-shuffle';
import type { Vocabulary } from '@/lib/types';

type QuizHeadword = Pick<Vocabulary, 'term'> & { headword_id?: string | null };
export type QuizSenseCandidate = QuizHeadword &
  Pick<Vocabulary, 'part_of_speech' | 'meaning_vi' | 'example_en'>;

export type QuizQuestion = {
  prompt: string;
  example: string | null;
  options: string[];
};

const partOfSpeechLabels = new Map([
  ['noun', 'danh từ'],
  ['verb', 'động từ'],
  ['adjective', 'tính từ'],
  ['adverb', 'trạng từ'],
  ['pronoun', 'đại từ'],
  ['preposition', 'giới từ'],
  ['conjunction', 'liên từ'],
  ['interjection', 'thán từ'],
  ['determiner', 'từ hạn định'],
  ['article', 'mạo từ'],
  ['auxiliary verb', 'trợ động từ'],
  ['modal verb', 'động từ khuyết thiếu'],
  ['phrasal verb', 'cụm động từ'],
  ['phrase', 'cụm từ'],
  ['idiom', 'thành ngữ'],
]);

function normalize(text: string) {
  return text.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
}

export { normalize as getHeadwordKey };

function sameHeadword(first: QuizHeadword, second: QuizHeadword) {
  return first.headword_id && second.headword_id
    ? first.headword_id === second.headword_id
    : normalize(first.term) === normalize(second.term);
}

export function getQuizSenseCandidates(
  catalog: readonly QuizSenseCandidate[],
  sessionWords: readonly QuizHeadword[],
): QuizSenseCandidate[] {
  const headwords = new Set(
    sessionWords.map(({ headword_id }) => headword_id).filter(Boolean),
  );
  const terms = new Set(sessionWords.map(({ term }) => normalize(term)));
  const legacyTerms = new Set(
    sessionWords
      .filter(({ headword_id }) => !headword_id)
      .map(({ term }) => normalize(term)),
  );

  return catalog
    .filter(({ headword_id, term }) =>
      headword_id
        ? headwords.has(headword_id) || legacyTerms.has(normalize(term))
        : terms.has(normalize(term)),
    )
    .map(({ term, headword_id, part_of_speech, meaning_vi, example_en }) => ({
      term,
      headword_id,
      part_of_speech,
      meaning_vi,
      example_en,
    }));
}

function score(text: string) {
  let value = 0;
  for (let i = 0; i < text.length; i++)
    value = ((value << 5) - value + text.charCodeAt(i)) | 0;
  return value >>> 0;
}

function choicesFor(
  word: Vocabulary,
  meanings: readonly string[],
  otherSenses: readonly QuizSenseCandidate[],
  example: string | null,
  seed: number,
) {
  const partOfSpeech = normalize(word.part_of_speech);
  const possible = new Set(
    otherSenses
      .filter((sense) =>
        example
          ? normalize(sense.example_en ?? '') === normalize(example)
          : normalize(sense.part_of_speech) === partOfSpeech,
      )
      .map((sense) => normalize(sense.meaning_vi)),
  );
  const siblingMeanings = new Set(
    otherSenses.map((sense) => normalize(sense.meaning_vi)),
  );
  const selected = new Set([normalize(word.meaning_vi)]);
  const closest: { meaning: string; rank: number }[] = [];

  for (const meaning of meanings) {
    const key = normalize(meaning);
    if (possible.has(key) || selected.has(key)) continue;
    selected.add(key);
    const rank =
      score(`${word.id}:${key}`) -
      (siblingMeanings.has(key) ? 0x1_0000_0000 : 0);
    const position = closest.findIndex((item) => item.rank > rank);
    if (position === -1) closest.push({ meaning, rank });
    else closest.splice(position, 0, { meaning, rank });
    if (closest.length > 3) closest.pop();
  }

  return shuffleWithSeed(
    [word.meaning_vi, ...closest.map((item) => item.meaning)],
    seed ^ score(word.id),
  );
}

export function getQuizQuestion(
  word: Vocabulary,
  meanings: readonly string[],
  candidates: readonly QuizSenseCandidate[],
  seed: number,
): QuizQuestion {
  const partOfSpeech = normalize(word.part_of_speech);
  const meaning = normalize(word.meaning_vi);
  const otherSenses = candidates.filter(
    (sense) =>
      sameHeadword(sense, word) && normalize(sense.meaning_vi) !== meaning,
  );
  const hasSamePartOfSpeech = otherSenses.some(
    (sense) => normalize(sense.part_of_speech) === partOfSpeech,
  );
  const sample = word.example_en?.trim() || null;
  const hasSharedExample =
    sample &&
    otherSenses.some(
      (sense) =>
        normalize(sense.example_en ?? '') === normalize(sample) &&
        normalize(sense.part_of_speech) === partOfSpeech,
    );
  const wordLabel = `“${word.term}”`;
  const type = partOfSpeechLabels.get(partOfSpeech) ?? word.part_of_speech;

  if (hasSamePartOfSpeech && (!sample || hasSharedExample)) {
    return {
      prompt: `Tự kiểm tra một nghĩa của ${wordLabel} (${type})`,
      example: sample,
      options: [word.meaning_vi],
    };
  }

  const useContext =
    hasSamePartOfSpeech ||
    (!otherSenses.length && ((seed ^ score(word.id)) & 1) === 0);
  const example = useContext ? sample : null;
  const prompt = example
    ? `Trong câu này, ${wordLabel} có nghĩa là gì?`
    : `Khi dùng như ${type}, ${wordLabel} có nghĩa là gì?`;
  return {
    prompt,
    example,
    options: choicesFor(word, meanings, otherSenses, example, seed),
  };
}
