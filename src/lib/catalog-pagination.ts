import { z } from 'zod';

export const catalogPageSize = 20;
export const catalogRefreshEvent = 'sunstone:catalog-refresh';
export const catalogScopes = [
  'library-folders',
  'library-words',
  'topic-words',
  'review-words',
  'confusion-pairs',
  'practice-groups',
  'public-folders',
  'public-words',
  'public-topic',
] as const;

export const catalogRequest = z.object({
  scope: z.enum(catalogScopes),
  id: z.string().max(120).default(''),
  q: z.string().max(120).default(''),
  filter: z.enum(['all', 'studied', 'new']).default('all'),
  cursor: z.string().max(600).optional(),
});

export type CatalogRequest = z.infer<typeof catalogRequest>;
const privateCursor = z.tuple([
  z.string(),
  z.string(),
  z.number().int().nonnegative(),
]);
export type PrivateCursor = z.infer<typeof privateCursor>;
export type PrivateCatalogRequest = Omit<CatalogRequest, 'cursor'> & {
  cursor?: PrivateCursor;
};

export function parsePrivateCursor(raw: string) {
  try {
    return privateCursor.safeParse(JSON.parse(raw)).data;
  } catch {
    return undefined;
  }
}

export type CatalogPage<T> = {
  entries: T[];
  nextCursor: string | null;
  total: number;
};
export type CatalogPaging = {
  hasMore: boolean;
  loadMore: () => void;
  total: number;
  retryPage?: () => void;
};
