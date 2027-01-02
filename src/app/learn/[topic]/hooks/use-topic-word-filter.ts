import { useState } from 'react';
import { useSearchPage } from '@/components/hooks/use-search-page';
import type { VocabularyTile } from '@/components/vocabulary-cabinet';

const filters = [
  { value: 'all', label: 'Tất cả' },
  { value: 'studied', label: 'Đã học' },
  { value: 'new', label: 'Từ mới' },
] as const;

type WordFilter = (typeof filters)[number]['value'];

export function useTopicWordFilter(userId: string, topicId: string) {
  const [filter, setFilter] = useState<WordFilter>('all');
  const search = useSearchPage<VocabularyTile>({
    scope: 'topic-words',
    userId,
    id: topicId,
    filter,
    enabled: Boolean(userId && topicId),
  });

  function selectFilter(value: string) {
    const next = filters.find((option) => option.value === value);
    if (next) setFilter(next.value);
  }

  return { filter, filters, selectFilter, search };
}
