"use client";

import { ArrowUpRight } from "lucide-react";
import { CabinetMessage } from "@/components/cabinet-message";
import { PaperLink, PaperTag } from "@/components/paper";
import { Text } from "@/components/ui/typography";
import { Layout } from "@/components/ui/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { CabinetEmpty, CabinetSkeleton, VirtualCabinet } from "@/components/virtual-cabinet";
import { locales } from "@/lib/app-config";
import type { CatalogPaging } from "@/lib/catalog-pagination";
import styles from "./vocabulary-cabinet.module.css";

export type VocabularyTile = {
  id: string;
  href: string;
  term: string;
  meaning: string;
  part?: string;
  partLanguage?: string;
  tags?: readonly { label: string; tone?: "studied" | "due" | "new" }[];
};

export function VocabularyCabinetEmpty({ title = "Không tìm thấy từ phù hợp", hint }: { title?: string; hint: string }) {
  return (
    <CabinetEmpty>
      <CabinetMessage title={title} hint={hint} />
    </CabinetEmpty>
  );
}

export function VocabularyCabinetSkeleton() {
  return (
    <CabinetSkeleton variant="words">
      {Array.from({ length: 8 }, (_, index) => (
        <Layout key={index} className={styles.wordCard}>
          <Skeleton className={index % 3 ? "mb-2 h-5 w-2/3" : "mb-2 h-5 w-1/2"} />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="mt-1 h-4 w-5/6" />
          <Skeleton className="h-6 w-14" />
        </Layout>
      ))}
    </CabinetSkeleton>
  );
}

export function VocabularyCabinet({ labelledBy, words, resetKey, prerenderAll, paging }: {
  labelledBy: string;
  words: readonly VocabularyTile[];
  resetKey?: string;
  prerenderAll?: boolean;
  paging?: CatalogPaging;
}) {
  return (
    <VirtualCabinet
      key={resetKey}
      labelledBy={labelledBy}
      items={words}
      getItemKey={(word) => word.id}
      renderItem={(word) => <WordTile word={word} />}
      columns={2}
      pageSize={24}
      estimateRowHeight={152}
      variant="words"
      prerenderAll={prerenderAll}
      paging={paging}
    />
  );
}

function WordTile({ word }: { word: VocabularyTile }) {
  return (
    <PaperLink href={word.href} className={styles.wordCard}>
      <Text as="strong" className={styles.term} lang={locales.english}>{word.term}</Text>
      <ArrowUpRight className={styles.arrow} aria-hidden="true" size={16} />
      <Text as="small" className={styles.partOfSpeech} lang={word.partLanguage ?? locales.english}>{word.part}</Text>
      <Text as="p" className={styles.meaning}>{word.meaning}</Text>
      {word.tags?.map(({ label, tone }) => <PaperTag key={label} className={tone && styles[tone]}>{label}</PaperTag>)}
    </PaperLink>
  );
}
