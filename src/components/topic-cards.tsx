'use client';

import { locales } from '@/lib/app-config';
import { topicHref } from '@/lib/vocabulary-path';
import { Heading, Text } from '@/components/ui/typography';
import { Layout } from '@/components/ui/layout';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { ContentSection } from '@/components/content-section';
import { DataState } from '@/components/data-state';
import { Empty } from '@/components/ui/empty';
import { PaperLink } from '@/components/paper';
import { StapleMeter } from '@/components/staple-meter';
import { VirtualCabinet } from '@/components/virtual-cabinet';
import { getTopicAppearance } from '@/lib/topic-appearance';
import type { CatalogPaging } from '@/lib/catalog-pagination';
import styles from './topic-cards.module.css';

export type CabinetTopic = {
  id: string;
  name: string;
  count: number;
  terms: readonly string[];
  studied?: number;
  href?: string;
};

export function TopicFolder({
  topic,
  index,
}: {
  topic: CabinetTopic;
  index: number;
}) {
  const { tone } = getTopicAppearance(topic.name);

  return (
    <PaperLink
      href={topic.href ?? topicHref(topic.id)}
      tone={tone}
      className={styles.folder}
    >
      <Layout className={styles.back} aria-hidden="true" data-tab={index % 3}>
        <Text className={styles.tab}>
          HS {String(index + 1).padStart(2, '0')}
        </Text>
      </Layout>
      <Layout className={styles.cover}>
        <Heading as="h3" className={styles.folderTitle}>
          {topic.name}
        </Heading>
        <Text as="p" className={styles.folderTerms} lang={locales.english}>
          {topic.terms.join(', ')}
          {topic.count > topic.terms.length && '…'}
        </Text>
        <Layout className={styles.folderProgress}>
          {topic.studied !== undefined && (
            <StapleMeter
              studied={topic.studied}
              count={topic.count}
              label={`Tiến độ ${topic.name}`}
            />
          )}
          <Text as="strong">
            {topic.studied !== undefined && `${topic.studied}/`}
            {topic.count} từ
          </Text>
        </Layout>
        <ArrowUpRight className={styles.arrow} size={19} aria-hidden="true" />
      </Layout>
    </PaperLink>
  );
}
export function TopicSection({
  id,
  topics,
  meta,
  action,
  emptyState,
  restorationKey,
  prerenderAll,
  paging,
}: {
  id: string;
  topics: readonly CabinetTopic[];
  restorationKey?: string;
  meta?: ReactNode;
  action?: ReactNode;
  emptyState?: ReactNode;
  prerenderAll?: boolean;
  paging?: CatalogPaging;
}) {
  return (
    <ContentSection id={id} title="Học theo chủ đề" meta={meta} action={action}>
      {topics.length ? (
        <Layout className={styles.folders}>
          <VirtualCabinet
            restorationKey={restorationKey}
            items={topics}
            getItemKey={(topic) => topic.id}
            renderItem={(topic, index) => (
              <Layout data-topic-file={topic.id}>
                <TopicFolder topic={topic} index={index} />
              </Layout>
            )}
            labelledBy={id}
            columns={1}
            pageSize={12}
            estimateRowHeight={156}
            variant="folders"
            prerenderAll={prerenderAll}
            paging={paging}
          />
        </Layout>
      ) : emptyState === undefined ? (
        <Empty className="empty-state">
          <DataState
            title="Chưa có chủ đề để học"
            hint="Chủ đề sẽ xuất hiện ở đây khi bộ từ được bổ sung."
          />
        </Empty>
      ) : (
        emptyState
      )}
    </ContentSection>
  );
}
