import { getHeadwordKey } from "@/components/study-session/lib/quiz-question";
import { appRoutes, studyConfig } from "@/lib/app-config";
import type { Vocabulary } from "@/lib/types";
import type { VocabularyConfusion } from "@/lib/vocabulary-confusions";

export function getConfusionPairModel(words: Vocabulary[], pairs: VocabularyConfusion[]) {
  const wordById = new Map(words.map((word) => [word.id, word]));
  return pairs.flatMap((pair) => {
    const first = wordById.get(pair.first_word_id);
    const second = wordById.get(pair.second_word_id);
    if (!first || !second || first.id === second.id || first.meaning_vi === second.meaning_vi || pair.times_chosen < studyConfig.minConfusionCount) return [];

    const query = new URLSearchParams({ first: first.id, second: second.id });
    const sameHeadword = getHeadwordKey(first.term) === getHeadwordKey(second.term);
    return [{ first, second, sameHeadword, timesChosen: pair.times_chosen, lastConfusedAt: pair.last_confused_at, href: `${appRoutes.practice}?${query}` }];
  }).sort((a, b) => b.timesChosen - a.timesChosen || Date.parse(b.lastConfusedAt) - Date.parse(a.lastConfusedAt)).slice(0, studyConfig.confusionDisplayLimit);
}
