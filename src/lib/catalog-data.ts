import 'server-only';

import type { D1Database } from '@cloudflare/workers-types';
import { appRoutes, studyConfig } from '@/lib/app-config';
import {
  catalogPageSize,
  type CatalogPage,
  type PrivateCatalogRequest,
  type PrivateCursor,
} from '@/lib/catalog-pagination';
import { catalogSearch } from '@/lib/catalog-search';
import { normalizeSearch } from '@/lib/vocabulary-search';
import { getTopicWordStatus } from '@/app/learn/[topic]/lib/get-topic-model';
import type { CabinetTopic } from '@/components/topic-cards';
import type { VocabularyTile } from '@/components/vocabulary-cabinet';
import type { PracticeScope } from '@/app/practice/lib/get-practice-model';
import { wordProfileHref } from '@/lib/vocabulary-path';

type RowKey = { sort_key: string; entry_key: string; total?: number };

async function readPage<Row extends RowKey, Entry>(
  db: D1Database,
  sql: string,
  args: (string | number | null)[],
  cursor: PrivateCursor | undefined,
  project: (row: Row) => Entry,
): Promise<CatalogPage<Entry>> {
  // Count on page one only. The carried total is display metadata, never an access or query limit.
  const offset = args.length + 1;
  const after = cursor
    ? `WHERE (sort_key, entry_key) > (?${offset}, ?${offset + 1})`
    : '';
  const values = cursor ? [...args, cursor[0], cursor[1]] : args;
  const { results } = await db
    .prepare(
      `
    WITH matched AS (${sql})
    SELECT matched.* ${cursor ? '' : ', count(*) OVER () AS total'} FROM matched
    ${after}
    ORDER BY sort_key, entry_key LIMIT ?${values.length + 1}
  `,
    )
    .bind(...values, catalogPageSize + 1)
    .all<Row>();
  const entries = results.slice(0, catalogPageSize);
  const last = entries.at(-1);
  const total = cursor?.[2] ?? results[0]?.total ?? 0;
  return {
    entries: entries.map(project),
    nextCursor:
      results.length > catalogPageSize && last
        ? JSON.stringify([last.sort_key, last.entry_key, total])
        : null,
    total,
  };
}

type WordRow = RowKey & {
  id: string;
  headword_id: string;
  term: string;
  meaning_vi: string;
  part_of_speech: string;
  topic: string;
  due_at: string | null;
  incorrect: number;
  manual: number;
};

export function readCatalogWords(
  db: D1Database,
  userId: string,
  request: PrivateCatalogRequest,
) {
  const { cursor, filter, id, q, scope } = request;
  const topic = scope === 'topic-words';
  const queue = scope === 'review-words';
  const perSense = topic || queue;
  const args: string[] = [];
  const withProgress = topic || filter !== 'all';
  if (withProgress || queue) args.push(userId);
  if (topic) args.push(id);
  const search = catalogSearch(q, args, !perSense);
  const progressFilter =
    filter === 'all'
      ? ''
      : filter === 'studied'
        ? 'AND p.word_id IS NOT NULL'
        : 'AND p.word_id IS NULL';
  const now = new Date();
  return readPage<WordRow, VocabularyTile>(
    db,
    `
    SELECT id, headword_id, term, meaning_vi, part_of_speech, topic, due_at, incorrect, manual,
           relevance || normalized_term AS sort_key, ${perSense ? 'id' : 'headword_id'} AS entry_key
    FROM (
      SELECT v.id, v.headword_id, v.term, v.meaning_vi, v.part_of_speech, t.name AS topic,
        ${withProgress ? 'p.due_at' : 'NULL'} AS due_at, s.term AS normalized_term, ${search.rank} AS relevance,
        ${queue ? `EXISTS (SELECT 1 FROM user_review_words r WHERE r.user_id = ?1 AND r.word_id = v.id AND r.reason = 'incorrect')` : '0'} AS incorrect,
        ${queue ? `EXISTS (SELECT 1 FROM user_review_words r WHERE r.user_id = ?1 AND r.word_id = v.id AND r.reason = 'manual')` : '0'} AS manual,
        ${perSense ? '1' : `row_number() OVER (PARTITION BY v.headword_id ORDER BY ${search.rank}, v.id)`} AS sense_rank
      FROM vocabulary v
      JOIN vocabulary_topics t ON t.id = v.topic_id
      JOIN catalog_search_entries s ON s.kind = 'word' AND s.id = v.id
      ${search.join}
      ${withProgress ? 'LEFT JOIN user_word_progress p ON p.word_id = v.id AND p.user_id = ?1' : ''}
      WHERE v.is_published = 1
        ${topic ? 'AND v.topic_id = ?2' : ''}
        ${progressFilter}
        AND ${search.where}
        ${queue ? 'AND v.id IN (SELECT word_id FROM user_review_words WHERE user_id = ?1)' : ''}
    ) WHERE sense_rank = 1
  `,
    args,
    cursor,
    (word) => {
      const tags: NonNullable<VocabularyTile['tags']>[number][] = [];
      if (topic) tags.push(getTopicWordStatus(word.due_at, now));
      if (queue && word.incorrect)
        tags.push({ label: 'Trả lời sai', tone: 'incorrect' });
      if (queue && word.manual)
        tags.push({ label: 'Đã đánh dấu', tone: 'marked' });
      if (!topic && !queue) tags.push({ label: word.topic });
      return {
        id: word.entry_key,
        href: wordProfileHref(word),
        term: word.term,
        meaning: word.meaning_vi,
        part: word.part_of_speech,
        tags,
      };
    },
  );
}

type FolderRow = RowKey & {
  name: string;
  count: number;
  studied: number;
  terms: string;
};
function folderSource(query: string, userId: string) {
  const args = [userId];
  const search = catalogSearch(query, args);
  // Group only this learner's progress. Empty topics stay hidden even on a fresh account.
  const sql = `
    SELECT t.id AS entry_key, ${search.rank} || s.term AS sort_key, t.name, coalesce(p.studied, 0) AS studied
    FROM vocabulary_topics t
    JOIN catalog_search_entries s ON s.kind = 'topic' AND s.id = t.id
    ${search.join}
    LEFT JOIN (
      SELECT v.topic_id, count(*) AS studied
      FROM user_word_progress up JOIN vocabulary v ON v.id = up.word_id AND v.is_published = 1
      WHERE up.user_id = ?1 GROUP BY v.topic_id
    ) p ON p.topic_id = t.id
    WHERE ${search.where}
      AND EXISTS (SELECT 1 FROM vocabulary WHERE topic_id = t.id AND is_published = 1)
  `;
  return { sql, args };
}

export function readCatalogFolders(
  db: D1Database,
  userId: string,
  { q, cursor }: PrivateCatalogRequest,
) {
  const folders = folderSource(q, userId);
  return readPage<FolderRow, CabinetTopic>(
    db,
    `
    SELECT folders.*,
      (SELECT count(*) FROM vocabulary WHERE topic_id = folders.entry_key AND is_published = 1) AS count,
      (SELECT json_group_array(term) FROM (
        SELECT term FROM vocabulary WHERE topic_id = folders.entry_key AND is_published = 1 ORDER BY id LIMIT 4
      )) AS terms
    FROM (${folders.sql}) folders
  `,
    folders.args,
    cursor,
    ({ entry_key, name, count, studied, terms }) => ({
      id: entry_key,
      name,
      count,
      studied,
      terms: JSON.parse(terms) as string[],
    }),
  );
}

type ScopeRow = RowKey & {
  name: string;
  count: number;
  kind: PracticeScope['kind'];
};
export function readPracticeGroups(
  db: D1Database,
  userId: string,
  { q, cursor }: PrivateCatalogRequest,
) {
  const folders = folderSource(q, userId);
  const searching = Boolean(normalizeSearch(q));
  return readPage<ScopeRow, PracticeScope>(
    db,
    `
    SELECT entry_key, '2' || sort_key AS sort_key, name, studied AS count, 'topic' AS kind FROM (${folders.sql})
    UNION ALL
    SELECT 'learned', '0', 'Tất cả từ đã học', count(*), 'learned'
      FROM user_word_progress p JOIN vocabulary v ON v.id = p.word_id AND v.is_published = 1
      WHERE p.user_id = ?1 ${searching ? "HAVING instr('tat ca tu da hoc', ?2) > 0" : ''}
    UNION ALL
    SELECT 'difficult', '1', 'Từ cần ôn lại', count(DISTINCT r.word_id), 'difficult'
      FROM user_review_words r JOIN vocabulary v ON v.id = r.word_id AND v.is_published = 1
      WHERE r.user_id = ?1 ${searching ? "HAVING instr('tu can on lai', ?2) > 0" : ''}
  `,
    folders.args,
    cursor,
    ({ entry_key, name, count, kind }) => ({
      id: entry_key,
      name,
      count,
      kind,
    }),
  );
}

export async function readPracticeStart(
  db: D1Database,
  userId: string,
  topicId: string,
) {
  const row = await db
    .prepare(
      `
    SELECT
      (SELECT count(*) FROM user_word_progress p JOIN vocabulary v ON v.id = p.word_id
        WHERE p.user_id = ?1 AND v.is_published = 1) AS learned,
      (SELECT count(DISTINCT r.word_id) FROM user_review_words r JOIN vocabulary v ON v.id = r.word_id
        WHERE r.user_id = ?1 AND v.is_published = 1) AS difficult,
      (SELECT t.name FROM vocabulary_topics t WHERE t.id = ?2
        AND EXISTS (SELECT 1 FROM vocabulary v WHERE v.topic_id = t.id AND v.is_published = 1)) AS name,
      (SELECT count(*) FROM user_word_progress p JOIN vocabulary v ON v.id = p.word_id
        WHERE p.user_id = ?1 AND v.topic_id = ?2 AND v.is_published = 1) AS studiedTopic
  `,
    )
    .bind(userId, topicId)
    .first<{
      learned: number;
      difficult: number;
      name: string | null;
      studiedTopic: number;
    }>();
  const { learned, difficult, name, studiedTopic } = row ?? {
    learned: 0,
    difficult: 0,
    name: null,
    studiedTopic: 0,
  };
  const initial: PracticeScope = name
    ? { id: topicId, name, count: studiedTopic, kind: 'topic' }
    : !learned && difficult > 0
      ? {
          id: 'difficult',
          name: 'Từ cần ôn lại',
          count: difficult,
          kind: 'difficult',
        }
      : {
          id: 'learned',
          name: 'Tất cả từ đã học',
          count: learned,
          kind: 'learned',
        };
  return { initial, canPractice: learned + difficult > 0 };
}

type PairRow = RowKey & {
  first_id: string;
  first_term: string;
  first_meaning: string;
  first_headword: string;
  second_id: string;
  second_term: string;
  second_meaning: string;
  second_headword: string;
  times: number;
};

export type CatalogPair = {
  first: { term: string; meaning_vi: string };
  second: { term: string; meaning_vi: string };
  sameHeadword: boolean;
  timesChosen: number;
  href: string;
};

export function readCatalogPairs(
  db: D1Database,
  userId: string,
  { q, cursor }: PrivateCatalogRequest,
) {
  return readPage<PairRow, CatalogPair>(
    db,
    `
    SELECT first.id AS first_id, first.term AS first_term, first.meaning_vi AS first_meaning, first.headword_id AS first_headword,
           second.id AS second_id, second.term AS second_term, second.meaning_vi AS second_meaning, second.headword_id AS second_headword,
           pairs.times, first.id || ':' || second.id AS entry_key,
           printf('%020d:%020d', 9223372036854775807 - pairs.times, 999999999999999 - CAST(strftime('%s', pairs.recent) AS INTEGER)) AS sort_key
    FROM (
      SELECT min(prompt_word_id, chosen_word_id) AS first_id, max(prompt_word_id, chosen_word_id) AS second_id,
             count(*) AS times, max(confused_at) AS recent
      FROM vocabulary_confusion_attempts WHERE user_id = ?1
      GROUP BY first_id, second_id HAVING count(*) >= ?3
    ) pairs
    JOIN vocabulary first ON first.id = pairs.first_id AND first.is_published = 1
    JOIN vocabulary second ON second.id = pairs.second_id AND second.is_published = 1
    JOIN catalog_search_entries fs ON fs.kind = 'word' AND fs.id = first.id
    JOIN catalog_search_entries ss ON ss.kind = 'word' AND ss.id = second.id
    WHERE first.meaning_vi <> second.meaning_vi
      AND (?2 IS NULL OR instr(fs.term, ?2) > 0 OR instr(ss.term, ?2) > 0
                      OR instr(fs.meaning, ?2) > 0 OR instr(ss.meaning, ?2) > 0)
  `,
    [userId, normalizeSearch(q) || null, studyConfig.minConfusionCount],
    cursor,
    ({
      first_id,
      second_id,
      first_term,
      second_term,
      first_meaning,
      second_meaning,
      first_headword,
      second_headword,
      times,
    }) => ({
      first: { term: first_term, meaning_vi: first_meaning },
      second: { term: second_term, meaning_vi: second_meaning },
      sameHeadword: first_headword === second_headword,
      timesChosen: times,
      href: `${appRoutes.practice}?${new URLSearchParams({ first: first_id, second: second_id })}`,
    }),
  );
}
