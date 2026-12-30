"use client";

import { locales } from "@/lib/app-config";
import { ArrowUpRight } from "lucide-react";
import { useId } from "react";
import { ContentSection } from "@/components/content-section";
import { EmptyState } from "@/components/empty-state";
import { PaperLink, PaperTag } from "@/components/paper";
import { Label } from "@/components/ui/label";
import { Layout } from "@/components/ui/layout";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/typography";
import { CabinetSkeleton, VirtualCabinet } from "@/components/virtual-cabinet";
import { wordProfileHref } from "@/lib/vocabulary-path";
import { useTopicWordFilter } from "../hooks/use-topic-word-filter";
import type { getTopicWordList } from "../lib/get-topic-model";
import styles from "./topic-overview.module.css";

type TopicWord = ReturnType<typeof getTopicWordList>[number];

export function TopicWordGridSkeleton() {
  return <>
    <Layout className={styles.filters}>
      <Skeleton className="h-11 w-16 rounded-full" />
      <Skeleton className="h-11 w-20 rounded-full" />
      <Skeleton className="h-11 w-20 rounded-full" />
    </Layout>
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
  </>;
}

function WordTile({ word }: { word: TopicWord }) {
  return (
    <PaperLink href={wordProfileHref(word)} className={styles.wordCard}>
      <Text as="strong" className={styles.term} lang={locales.english}>{word.term}</Text>
      <ArrowUpRight className={styles.arrow} aria-hidden="true" size={16} />
      <Text as="small" className={styles.partOfSpeech} lang={locales.english}>{word.part_of_speech}</Text>
      <Text as="p" className={styles.meaning}>{word.meaning_vi}</Text>
      <PaperTag className={styles[word.status.tone]}>{word.status.label}</PaperTag>
    </PaperLink>
  );
}

export function TopicWordGrid({ title, words }: { title: string; words: TopicWord[] }) {
  const filterId = useId();
  const { filter, filters, selectFilter, visible } = useTopicWordFilter(words);

  return (
    <ContentSection id="topic-words" className={styles.words} title={title} meta={<Text role="status">{visible.length} từ</Text>}>
      <RadioGroup value={filter} onValueChange={selectFilter} orientation="horizontal" aria-label="Lọc từ theo tiến độ" className={styles.filters}>
        {filters.map(({ value, label }) => (
          <Label key={value} htmlFor={`${filterId}-${value}`} className={styles.filter}>
            <RadioGroupItem className="sr-only" id={`${filterId}-${value}`} value={value} />
            {label}
          </Label>
        ))}
      </RadioGroup>
      {visible.length ? (
        <VirtualCabinet
          key={filter}
          labelledBy="topic-words"
          items={visible}
          getItemKey={(word) => word.headword_id ?? word.id}
          renderItem={(word) => <WordTile word={word} />}
          columns={2}
          pageSize={24}
          estimateRowHeight={152}
          variant="words"
        />
      ) : <EmptyState title={filter === "studied" ? "Chưa có từ đã học" : "Đã xem hết từ mới"}>Chọn bộ lọc khác để xem thêm từ.</EmptyState>}
    </ContentSection>
  );
}
