"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";
import { ContentSection } from "@/components/content-section";
import { EmptyState } from "@/components/empty-state";
import { WorkspaceSkeleton } from "@/components/workspace-data/workspace-data-view";
import { SearchResultsSkeleton } from "./library-skeletons";
import { PaperHeading } from "@/components/paper";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { VocabularyList } from "@/components/vocabulary-list";
import { useLibrarySearch } from "../hooks/use-library-search";
import styles from "./library-search.module.css";

export function LibrarySearch({ userId, children }: { userId?: string; children: ReactNode }) {
  const { query, changeQuery, clearQuery, inputRef, isSearching, loading, failed, retry, results, total, showMore } = useLibrarySearch(userId ?? "");
  const ready = isSearching && !loading && !failed;

  return <>
    <Layout as="section" className={styles.intro} aria-labelledby="library-title">
      <PaperHeading as="h1" id="library-title">Tủ hồ sơ từ</PaperHeading>
      <Layout className={styles.search} role="search" aria-label="Tra từ trong bộ từ vựng">
        <Label htmlFor="library-search">Tìm từ tiếng Anh hoặc nghĩa tiếng Việt</Label>
        <InputGroup className={styles.searchField}>
          <InputGroupAddon aria-hidden="true" className={styles.searchStart}>
            <Search size={20} className={styles.searchIcon} />
          </InputGroupAddon>
          <InputGroupInput
            id="library-search"
            disabled={!userId}
            className={styles.searchInput}
            type="search"
            ref={inputRef}
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            inputMode="search"
            autoComplete="off"
            placeholder="Ví dụ: deadline, hạn chót"
          />
          {query.length > 0 && (
            <InputGroupAddon align="inline-end" className={styles.searchEnd}>
              <InputGroupButton size="icon-sm" className={styles.clearSearch} aria-label="Xóa tìm kiếm" onClick={clearQuery}>
                <X aria-hidden="true" />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </Layout>
    </Layout>

    <Text as="p" className="sr-only" role="status">{ready ? `Tìm thấy ${total} từ` : ""}</Text>
    {isSearching ? (
      <ContentSection id="library-results" title="Kết quả tìm kiếm" meta={ready ? `${total} từ` : undefined}>
        {loading ? (
          <WorkspaceSkeleton label="Đang tải danh sách từ…"><SearchResultsSkeleton /></WorkspaceSkeleton>
        ) : failed ? (
          <EmptyState title="Chưa tải được danh sách từ" action={<Button type="button" onClick={retry}>Thử lại</Button>}>
            <Text role="alert">Kiểm tra kết nối rồi thử lại.</Text>
          </EmptyState>
        ) : results.length ? (
          <VocabularyList words={results.map((word) => ({ ...word, tag: word.topic }))} />
        ) : <EmptyState title="Không tìm thấy từ phù hợp">Thử một từ hoặc cụm từ khác.</EmptyState>}
        {total > results.length && <Button type="button" variant="outline" className="mt-4" onClick={showMore}>Xem thêm</Button>}
      </ContentSection>
    ) : children}
  </>;
}
