import { partLabel } from '@/lib/part-of-speech';
import type { Vocabulary } from '@/lib/types';

export function getSenseRows(senses: readonly Vocabulary[]) {
  const groups = new Map<string, Vocabulary[]>();
  for (const sense of senses) {
    const part = sense.part_of_speech.trim().toLowerCase();
    const group = groups.get(part) ?? [];
    group.push(sense);
    groups.set(part, group);
  }
  return Array.from(groups).flatMap(([part, entries]) =>
    entries.map((sense, index) => ({
      sense,
      heading: index === 0 ? partLabel(part) : undefined,
    })),
  );
}
