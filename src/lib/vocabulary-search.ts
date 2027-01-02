export function normalizeSearch(value: string) {
  // Keep the lookup keys aligned with the SQL fold in 0004_catalog_fts.sql.
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('đ', 'd')
    .replaceAll('ø', 'o')
    .replace(/[\s!-\/:-@\[-`{-~\u2010-\u2015\u2018-\u201f\u2212]+/gu, ' ')
    .trim();
}

// Match the relevance buckets used in the private catalog before the term and ID tie-breakers.
export function searchRank(query: string, term: string, meaning: string) {
  const normalizedTerm = normalizeSearch(term);
  if (normalizedTerm === query) return 0;
  if (normalizeSearch(meaning) === query) return 1;
  return normalizedTerm.startsWith(query) ? 2 : 3;
}

export function matchesSearch(search: string, ...values: string[]) {
  return (
    !search || values.some((value) => normalizeSearch(value).includes(search))
  );
}
