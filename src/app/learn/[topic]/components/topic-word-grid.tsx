'use client';

import { useId } from 'react';
import { ContentSection } from '@/components/content-section';
import { CatalogStatus, noWordMatches } from '@/components/catalog-status';
import {
  VocabularyCabinet,
  VocabularyCabinetSkeleton,
} from '@/components/vocabulary-cabinet';
import { SearchInput } from '@/components/vocabulary-search';
import { Label } from '@/components/ui/label';
import { Layout } from '@/components/ui/layout';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/typography';
import { useTopicWordFilter } from '../hooks/use-topic-word-filter';
import styles from './topic-overview.module.css';

export function TopicWordGridSkeleton() {
  return (
    <>
      <Layout className={styles.filters}>
        <Skeleton className="h-11 w-16 rounded-full" />
        <Skeleton className="h-11 w-20 rounded-full" />
        <Skeleton className="h-11 w-20 rounded-full" />
      </Layout>
      <VocabularyCabinetSkeleton />
    </>
  );
}

export function TopicWordGrid({
  title,
  userId,
  topicId,
}: {
  title: string;
  userId: string;
  topicId: string;
}) {
  const filterId = useId();
  const { filter, filters, selectFilter, search } = useTopicWordFilter(
    userId,
    topicId,
  );
  const empty = {
    all: { title: 'Chủ đề này chưa có từ', hint: 'Thử mở một chủ đề khác.' },
    studied: {
      title: 'Chưa có từ đã học',
      hint: 'Chọn bộ lọc khác để xem thêm từ.',
    },
    new: {
      title: 'Đã xem hết từ mới',
      hint: 'Chọn bộ lọc khác để xem thêm từ.',
    },
  };

  return (
    <ContentSection
      id="topic-words"
      className={styles.words}
      title={title}
      meta={
        !search.loading && !search.error ? (
          <Text role="status">{search.total} từ</Text>
        ) : undefined
      }
    >
      <SearchInput
        value={search.value}
        onChange={search.setValue}
        busy={search.busy}
      />
      <RadioGroup
        value={filter}
        onValueChange={selectFilter}
        orientation="horizontal"
        aria-label="Lọc từ theo tiến độ"
        className={styles.filters}
      >
        {filters.map(({ value, label }) => (
          <Label
            key={value}
            htmlFor={`${filterId}-${value}`}
            className={styles.filter}
          >
            <RadioGroupItem
              className="sr-only"
              id={`${filterId}-${value}`}
              value={value}
            />
            {label}
          </Label>
        ))}
      </RadioGroup>
      {search.entries.length ? (
        <VocabularyCabinet
          labelledBy="topic-words"
          resetKey={search.resetKey}
          words={search.entries}
          paging={search}
        />
      ) : (
        search.loading && <VocabularyCabinetSkeleton />
      )}
      <CatalogStatus
        result={search}
        inCabinet
        empty={
          search.query
            ? { ...noWordMatches, hint: 'Thử từ khác hoặc đổi bộ lọc.' }
            : empty[filter]
        }
      />
    </ContentSection>
  );
}
