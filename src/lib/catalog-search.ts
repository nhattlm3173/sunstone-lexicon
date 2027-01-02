import 'server-only';

import { normalizeSearch } from './vocabulary-search';

// Only parameter numbers enter the SQL. Bind the user's input as one literal FTS phrase.
// Short queries cannot use trigram MATCH. Keep substring search inside bounded lists.
export function catalogSearch(
  query: string,
  args: string[],
  globalWords = false,
) {
  const q = normalizeSearch(query);
  if (!q) return { join: '', where: '1', rank: "'0'" };
  const term = `?${args.push(q)}`;
  const rank = `CASE WHEN s.term = ${term} THEN '0' WHEN s.meaning = ${term} THEN '1'
    WHEN instr(s.term, ${term}) = 1 THEN '2' ELSE '3' END`;
  if (Array.from(q).length < 3) {
    const where = globalWords
      ? `s.term >= ${term} AND s.term < ${term} || char(1114111)`
      : `(instr(s.term, ${term}) > 0 OR instr(s.meaning, ${term}) > 0)`;
    return { join: '', where, rank };
  }
  // Joining on the integer rowid lets SQLite start with FTS hits instead of scanning all words.
  const join =
    'JOIN catalog_search_fts ON catalog_search_fts.rowid = s.search_id';
  const where = `catalog_search_fts MATCH ('"' || replace(${term}, '"', '""') || '"')`;
  return { join, where, rank };
}
