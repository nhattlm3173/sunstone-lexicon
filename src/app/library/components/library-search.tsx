"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";
import { ContentSection } from "@/components/content-section";
import { EmptyState } from "@/components/empty-state";
import { PaperHeading } from "@/components/paper";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { VocabularyList } from "@/components/vocabulary-list";
import { useLibrarySearch, type LibrarySearchWord } from "../hooks/use-library-search";
import styles from "./library-search.module.css";

export function LibrarySearch({ words, children }: { words: LibrarySearchWord[]; children: ReactNode }) {
  const { query, setQuery, clearQuery, inputRef, isSearching, results } = useLibrarySearch(words);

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
            className={styles.searchInput}
            type="search"
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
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

    <Text as="p" className="sr-only" role="status">{isSearching ? `Tìm thấy ${results.length} từ` : ""}</Text>
    {isSearching ? (
      <ContentSection id="library-results" title="Kết quả tìm kiếm" meta={`${results.length} từ`}>
        {results.length ? (
          <VocabularyList words={results.map((word) => ({ ...word, tag: word.topic }))} />
        ) : <EmptyState title="Không tìm thấy từ phù hợp">Thử một từ hoặc cụm từ khác.</EmptyState>}
      </ContentSection>
    ) : children}
  </>;
}
