import { locales } from '@/lib/app-config';
import { ArrowRight } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { AppLink } from '@/components/app-link';
import { PaperPanel } from '@/components/paper';
import { Item, ItemContent, ItemDescription } from '@/components/ui/item';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { VirtualList } from '@/components/virtual-list/virtual-list';
import type { Vocabulary } from '@/lib/types';
import { wordProfileHref } from '@/lib/vocabulary-path';
import styles from '@/components/word-profile.module.css';
import { getSenseRows } from '../lib/get-sense-rows';

export function WordSenses({
  active,
  senses,
}: {
  active: Vocabulary;
  senses: readonly Vocabulary[];
}) {
  const rows = getSenseRows(senses);
  return (
    <PaperPanel
      as="section"
      labelledBy="word-senses"
      className={styles.detailSheet}
    >
      <Layout className={styles.sensesHeading}>
        <Heading id="word-senses">Các nghĩa của từ</Heading>
        <ActionLink href={wordProfileHref(active, 'quiz')} variant="outline">
          Luyện các nghĩa
        </ActionLink>
      </Layout>
      <VirtualList
        items={rows}
        labelledBy="word-senses"
        estimateRowHeight={69}
        getItemKey={({ sense }) => sense.id}
        renderItem={({ sense, heading }) => (
          <SenseRow
            sense={sense}
            heading={heading}
            current={sense.id === active.id}
          />
        )}
      />
    </PaperPanel>
  );
}

function SenseRow({
  sense,
  heading,
  current,
}: {
  sense: Vocabulary;
  heading?: string;
  current: boolean;
}) {
  return (
    <>
      {heading !== undefined && (
        <Heading as="h3" className={styles.senseGroup}>
          {heading}
        </Heading>
      )}
      <Item
        asChild
        size="sm"
        variant={current ? 'muted' : 'default'}
        className={styles.senseItem}
      >
        <AppLink
          href={wordProfileHref(sense)}
          aria-current={current ? 'page' : undefined}
        >
          <ItemContent>
            <Text as="strong">{sense.meaning_vi}</Text>
            {sense.example_en && (
              <ItemDescription lang={locales.english}>
                {sense.example_en}
              </ItemDescription>
            )}
          </ItemContent>
          <ArrowRight size={16} aria-hidden="true" />
        </AppLink>
      </Item>
    </>
  );
}
