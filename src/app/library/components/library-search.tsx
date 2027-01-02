'use client';

import type { ReactNode } from 'react';
import { ContentSection } from '@/components/content-section';
import { PaperHeading } from '@/components/paper';
import { SearchInput } from '@/components/vocabulary-search';
import { Text } from '@/components/ui/typography';
import {
  VocabularyCabinet,
  VocabularyCabinetSkeleton,
  type VocabularyTile,
} from '@/components/vocabulary-cabinet';
import { CatalogStatus, noWordMatches } from '@/components/catalog-status';
import { useSearchPage } from '@/components/hooks/use-search-page';

export function LibrarySearch({
  userId,
  children,
}: {
  userId?: string;
  children: ReactNode;
}) {
  const search = useSearchPage<VocabularyTile>({
    scope: 'library-words',
    userId,
    enabled: Boolean(userId),
    searchOnly: true,
  });
  const { query, entries, loading, error, total } = search;
  return (
    <>
      <PaperHeading
        as="h1"
        id="library-title"
        className="text-[clamp(2rem,6vw,4.1rem)]"
      >
        Tủ hồ sơ từ
      </PaperHeading>
      <SearchInput
        value={search.value}
        onChange={search.setValue}
        disabled={!userId}
        busy={search.busy}
      />

      {query ? (
        <ContentSection
          id="library-results"
          title="Kết quả tìm kiếm"
          meta={
            !loading && !error ? (
              <Text role="status">{total} từ</Text>
            ) : undefined
          }
        >
          {loading ? (
            <VocabularyCabinetSkeleton />
          ) : (
            entries.length > 0 && (
              <VocabularyCabinet
                labelledBy="library-results"
                resetKey={search.resetKey}
                words={entries}
                paging={search}
              />
            )
          )}
          <CatalogStatus result={search} inCabinet empty={noWordMatches} />
        </ContentSection>
      ) : (
        children
      )}
    </>
  );
}
