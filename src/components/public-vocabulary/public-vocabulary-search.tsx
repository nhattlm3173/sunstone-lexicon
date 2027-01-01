"use client";

import type { ReactNode } from "react";
import { CatalogStatus } from "@/components/catalog-status";
import { ContentSection } from "@/components/content-section";
import { useSearchPage } from "@/components/hooks/use-search-page";
import { Text } from "@/components/ui/typography";
import { VocabularyCabinet, VocabularyCabinetEmpty, VocabularyCabinetSkeleton, type VocabularyTile } from "@/components/vocabulary-cabinet";
import { SearchInput } from "@/components/vocabulary-search";
import type { CatalogPage } from "@/lib/catalog-pagination";

export function PublicVocabularySearch({ topicId, initialPage, folders }: {
  topicId?: string; initialPage?: CatalogPage<VocabularyTile>; folders?: ReactNode;
}) {
  const search = useSearchPage<VocabularyTile>({ scope: topicId ? "public-topic" : "public-words", id: topicId, initialPage, searchOnly: !topicId });
  const field = <SearchInput value={search.value} onChange={search.setValue} busy={search.busy} />;
  if (folders && !search.query) return <>{field}{folders}</>;
  return <>
    {folders && field}
    <ContentSection id="public-words-title" title={folders ? "Kết quả tìm kiếm" : "Từ vựng trong chủ đề"} meta={
      !search.loading && !search.error ? <Text role="status">{search.total} từ</Text> : undefined
    }>
      {!folders && field}
      {search.entries.length ? (
        <VocabularyCabinet labelledBy="public-words-title" resetKey={search.resetKey} prerenderAll={!search.query}
          words={search.entries} paging={search} />
      ) : search.loading ? <VocabularyCabinetSkeleton />
        : !search.error && <VocabularyCabinetEmpty hint="Thử một từ hoặc nghĩa khác." />}
      <CatalogStatus result={search} />
    </ContentSection>
  </>;
}
