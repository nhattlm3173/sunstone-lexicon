import "server-only";

import { locales } from "@/lib/app-config";
import { catalogPageSize, type CatalogPage } from "@/lib/catalog-pagination";
import { listPublicFolders, listPublicWords, publicTopics, type PublicTopic } from "@/lib/public-vocabulary";
import { matchesSearch, normalizeSearch, searchRank } from "@/lib/vocabulary-search";

function pageOf<T extends { id: string }>(all: T[], cursor?: string): CatalogPage<T> {
  const cursorIndex = cursor ? all.findIndex(({ id }) => id === cursor) : -1;
  if (cursor && cursorIndex < 0) return { entries: [], nextCursor: null, total: all.length };
  const start = cursor ? cursorIndex + 1 : 0;
  const entries = all.slice(start, start + catalogPageSize);
  return { entries, nextCursor: start + entries.length < all.length ? entries.at(-1)?.id ?? null : null, total: all.length };
}

export function readPublicFolders(query = "", cursor?: string) {
  return pageOf(listPublicFolders().filter(({ name }) => matchesSearch(normalizeSearch(query), name)), cursor);
}

export function readPublicWords(query = "", cursor?: string, topic?: PublicTopic) {
  const matches = listPublicWords(topic, query);
  const q = normalizeSearch(query);
  if (!topic || q) {
    const rank = ({ tile }: typeof matches[number]) => q ? searchRank(q, tile.term, tile.meaning) : 0;
    matches.sort((a, b) => {
      return rank(a) - rank(b) || a.tile.term.localeCompare(b.tile.term, locales.english) || a.tile.id.localeCompare(b.tile.id);
    });
  }
  return pageOf(matches.map(({ topic: name, tile }) => topic ? tile : { ...tile, tags: [{ label: name }] }), cursor);
}

export function findPublicTopic(id: string) {
  return publicTopics.find((topic) => topic.id === id);
}
