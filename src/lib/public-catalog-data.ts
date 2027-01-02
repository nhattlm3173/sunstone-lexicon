import 'server-only';

import { catalogPageSize, type CatalogPage } from '@/lib/catalog-pagination';
import {
  listPublicFolders,
  searchPublicWords,
  publicTopics,
  type PublicTopic,
} from '@/lib/public-vocabulary';
import { matchesSearch, normalizeSearch } from '@/lib/vocabulary-search';

function pageOf<T extends { id: string }>(
  all: T[],
  cursor?: string,
): CatalogPage<T> {
  const cursorIndex = cursor ? all.findIndex(({ id }) => id === cursor) : -1;
  if (cursor && cursorIndex < 0)
    return { entries: [], nextCursor: null, total: all.length };
  const start = cursor ? cursorIndex + 1 : 0;
  const entries = all.slice(start, start + catalogPageSize);
  return {
    entries,
    nextCursor:
      start + entries.length < all.length ? (entries.at(-1)?.id ?? null) : null,
    total: all.length,
  };
}

export function readPublicFolders(query = '', cursor?: string) {
  return pageOf(
    listPublicFolders().filter(({ name }) =>
      matchesSearch(normalizeSearch(query), name),
    ),
    cursor,
  );
}

export function readPublicWords(
  query = '',
  cursor?: string,
  topic?: PublicTopic,
) {
  return pageOf(searchPublicWords(query, topic), cursor);
}

export function findPublicTopic(id: string) {
  return publicTopics.find((topic) => topic.id === id);
}
