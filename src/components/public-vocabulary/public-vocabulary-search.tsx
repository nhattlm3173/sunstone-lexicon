'use client';

import type { ReactNode } from 'react';
import { ContentSection } from '@/components/content-section';
import { Text } from '@/components/ui/typography';
import { noWordMatches } from '@/components/catalog-status';
import { DataState } from '@/components/data-state';
import { CabinetEmpty } from '@/components/virtual-cabinet';
import { VocabularyCabinet } from '@/components/vocabulary-cabinet';
import { SearchInput } from '@/components/vocabulary-search';
import { usePublicSearch } from './hooks/use-public-search';

export function PublicVocabularySearch({
  topicId,
  folders,
}: {
  topicId?: string;
  folders?: ReactNode;
}) {
  const search = usePublicSearch(topicId);
  const field = <SearchInput value={search.value} onChange={search.setValue} />;
  if (folders && !search.query)
    return (
      <>
        {field}
        {folders}
      </>
    );
  return (
    <>
      {folders && field}
      <ContentSection
        id="public-words-title"
        title={folders ? 'Kết quả tìm kiếm' : 'Từ vựng trong chủ đề'}
        meta={<Text role="status">{search.words.length} từ</Text>}
      >
        {!folders && field}
        {search.words.length ? (
          <VocabularyCabinet
            labelledBy="public-words-title"
            resetKey={search.query}
            prerenderAll={!search.query}
            words={search.words}
          />
        ) : (
          <CabinetEmpty>
            {search.query ? (
              <DataState kind="search" {...noWordMatches} />
            ) : (
              <DataState
                title="Chủ đề này chưa có từ"
                hint="Thử mở một chủ đề khác."
              />
            )}
          </CabinetEmpty>
        )}
      </ContentSection>
    </>
  );
}
