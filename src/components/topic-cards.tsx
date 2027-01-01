"use client";

import { locales } from "@/lib/app-config";
import { topicHref } from "@/lib/vocabulary-path";
import { Heading, Text } from "@/components/ui/typography";
import { Layout, List } from "@/components/ui/layout";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Package, Plane, WalletCards } from "lucide-react";
import type { ReactNode } from "react";
import { ContentSection } from "@/components/content-section";
import { MotionListItem } from "@/components/motion-elements";
import { PaperIcon, PaperLink, PaperPanel } from "@/components/paper";
import { StapleMeter } from "@/components/staple-meter";
import { VirtualCabinet } from "@/components/virtual-cabinet";
import type { getTopicSummaries } from "@/lib/data";
import { getTopicAppearance } from "@/lib/topic-appearance";
import styles from "./topic-cards.module.css";

type Topic = ReturnType<typeof getTopicSummaries>[number];
type TopicPreview = { name: string; term: string };

const icons = { lime: CalendarDays, blue: BriefcaseBusiness, orange: Package, lilac: Plane, mint: WalletCards };

function TopicFolder({ topic, index }: { topic: Topic; index: number }) {
  const { tone } = getTopicAppearance(topic.name);

  return (
    <PaperLink href={topicHref(topic.id)} tone={tone} className={styles.folder}>
      <Layout className={styles.back} aria-hidden="true" data-tab={index % 3}>
        <Text className={styles.tab}>HS {String(index + 1).padStart(2, "0")}</Text>
      </Layout>
      <Layout className={styles.cover}>
        <Heading as="h3" className={styles.folderTitle}>{topic.name}</Heading>
        <Text as="p" className={styles.folderTerms} lang={locales.english}>{topic.terms.join(", ")}{topic.count > topic.terms.length && "…"}</Text>
        <Layout className={styles.folderProgress}>
          <StapleMeter studied={topic.studied} count={topic.count} label={`Tiến độ ${topic.name}`} />
          <Text as="strong">{topic.studied}/{topic.count} từ</Text>
        </Layout>
        <ArrowUpRight className={styles.arrow} size={19} aria-hidden="true" />
      </Layout>
    </PaperLink>
  );
}

function TopicPreviewCard({ topic, index }: { topic: TopicPreview; index: number }) {
  const { tone } = getTopicAppearance(topic.name);
  const Icon = icons[tone];

  return (
    <MotionListItem index={index}>
      <PaperPanel tone={tone} className={styles.preview}>
        <PaperIcon><Icon size={22} /></PaperIcon>
        <Heading as="h3" className={styles.title}>{topic.name}</Heading>
        <Text as="strong" lang={locales.english} className={styles.term}>{topic.term}</Text>
      </PaperPanel>
    </MotionListItem>
  );
}

export function TopicSection({ id, topics, meta, action, emptyState, restorationKey }: {
  id: string;
  topics: Topic[];
  restorationKey?: string;
  meta?: ReactNode;
  action?: ReactNode;
  emptyState?: ReactNode;
}) {
  return (
    <ContentSection id={id} title="Học theo chủ đề" meta={meta} action={action}>
      {topics.length ? (
        <Layout className={styles.folders}>
          <VirtualCabinet
            restorationKey={restorationKey}
            items={topics}
            getItemKey={(topic) => topic.id}
            renderItem={(topic, index) => <TopicFolder topic={topic} index={index} />}
            labelledBy={id}
            columns={1}
            pageSize={12}
            estimateRowHeight={156}
            variant="folders"
          />
        </Layout>
      ) : emptyState}
    </ContentSection>
  );
}

export function TopicPreviewSection({ topics }: { topics: readonly TopicPreview[] }) {
  return (
    <ContentSection id="guest-topics-title" title="Học từ theo chủ đề">
      <List className={styles.grid} role="list">{topics.map((topic, index) => <TopicPreviewCard key={topic.name} topic={topic} index={index} />)}</List>
    </ContentSection>
  );
}
