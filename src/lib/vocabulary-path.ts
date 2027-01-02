import { appRoutes, type topicStudyModes } from '@/lib/app-config';
import type { Vocabulary } from '@/lib/types';

export function topicHref(
  topicId: string,
  mode?: keyof typeof topicStudyModes,
) {
  const path = `${appRoutes.learn}/${topicId}`;
  return mode ? `${path}?mode=${mode}` : path;
}

export function wordProfileHref(
  word: Pick<Vocabulary, 'id' | 'headword_id'>,
  mode?: 'quiz',
) {
  const query = new URLSearchParams();
  if (word.headword_id) query.set('sense', word.id);
  if (mode) query.set('mode', mode);
  const path = `${appRoutes.words}/${word.headword_id ?? word.id}`;
  return query.size ? `${path}?${query}` : path;
}
