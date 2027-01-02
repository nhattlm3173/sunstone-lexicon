import { useState } from 'react';
import { publicTopics, searchPublicWords } from '@/lib/public-vocabulary';
import { normalizeSearch } from '@/lib/vocabulary-search';

export function usePublicSearch(topicId?: string) {
  const [value, setValue] = useState('');
  const query = normalizeSearch(value);
  const topic = publicTopics.find(({ id }) => id === topicId);
  const words = topic || query ? searchPublicWords(query, topic) : [];
  return { value, setValue, query, words };
}
