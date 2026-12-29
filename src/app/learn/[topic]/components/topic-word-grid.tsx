"use client";

import { ArrowUpRight } from "lucide-react";
import { useId } from "react";
import { ContentSection } from "@/components/content-section";
import { EmptyState } from "@/components/empty-state";
import { PaperLink, PaperTag } from "@/components/paper";
import { Label } from "@/components/ui/label";
import { List, ListItem } from "@/components/ui/layout";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Text } from "@/components/ui/typography";
import { useTopicWordFilter } from "../hooks/use-topic-word-filter";
import type { getTopicWordList } from "../lib/get-topic-model";
import styles from "./topic-overview.module.css";

type TopicWord = ReturnType<typeof getTopicWordList>[number];

function WordTile({ word }: { word: TopicWord }) {
  return (
    <ListItem>
      <PaperLink href={`/words/${word.id}`} className={styles.wordCard}>
        <Text as="strong" className={styles.term} lang="en">{word.term}</Text>
        <ArrowUpRight className={styles.arrow} aria-hidden="true" size={16} />
        <Text as="small" className={styles.partOfSpeech} lang="en">{word.part_of_speech}</Text>
        <Text as="p" className={styles.meaning}>{word.meaning_vi}</Text>
        <PaperTag className={styles[word.status.tone]}>{word.status.label}</PaperTag>
      </PaperLink>
    </ListItem>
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
        <List className={styles.grid} role="list">
          {visible.map((word) => <WordTile key={word.id} word={word} />)}
        </List>
      ) : <EmptyState title={filter === "studied" ? "Chưa có từ đã học" : "Đã xem hết từ mới"}>Chọn bộ lọc khác để xem thêm từ.</EmptyState>}
    </ContentSection>
  );
}
