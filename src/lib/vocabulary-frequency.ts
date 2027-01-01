import registry from '../../data/vocabulary-frequency.json';

const sources = ['TSL', 'NGSL', 'BSL'] as const;

export type VocabularyFrequency = {
  source: (typeof sources)[number];
  version: string;
  rank: number;
  total: number;
  sourceUrl: string;
};

const frequencies = new Map<string, VocabularyFrequency[]>();
for (const source of sources) {
  const { headwords, sourceUrl, version } = registry[source];
  for (const [index, term] of headwords.entries()) {
    const items = frequencies.get(term) ?? [];
    items.push({
      source,
      version,
      rank: index + 1,
      total: headwords.length,
      sourceUrl,
    });
    frequencies.set(term, items);
  }
}

export function getVocabularyFrequency(term: string): VocabularyFrequency[] {
  return frequencies.get(term.normalize('NFKC').trim().toLowerCase()) ?? [];
}
