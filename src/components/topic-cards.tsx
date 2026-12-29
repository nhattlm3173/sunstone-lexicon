import { Heading, Text } from "@/components/ui/typography";
import { List } from "@/components/ui/layout";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Package, Plane, WalletCards } from "lucide-react";
import type { ReactNode } from "react";
import { ContentSection } from "@/components/content-section";
import { MotionListItem } from "@/components/motion-elements";
import { PaperIcon, PaperLink, PaperPanel } from "@/components/paper";
import { StapleMeter } from "@/components/staple-meter";
import { Layout } from "@/components/ui/layout";
import type { getTopicSummaries } from "@/lib/data";
import { getTopicAppearance } from "@/lib/topic-appearance";
import styles from "./topic-cards.module.css";

type Topic = ReturnType<typeof getTopicSummaries>[number];
type TopicPreview = { name: string; term: string };

const icons = { lime: CalendarDays, blue: BriefcaseBusiness, orange: Package, lilac: Plane, mint: WalletCards };
const folderOrder = { mint: 0, lilac: 1, orange: 2, blue: 3, lime: 4 };

function TopicFolder({ topic, index }: { topic: Topic; index: number }) {
  const { tone } = getTopicAppearance(topic.name);

  return (
    <MotionListItem index={index} className={styles.folderItem}>
      <PaperLink href={`/learn/${topic.id}`} tone={tone} className={styles.folder}>
        <Heading as="h3" className={styles.folderTitle}>{topic.name}</Heading>
        <Text as="p" className={styles.folderTerms} lang="en">{topic.terms.join(", ")}{topic.count > topic.terms.length && "…"}</Text>
        <Layout className={styles.folderProgress}>
          <StapleMeter studied={topic.studied} count={topic.count} label={`Tiến độ ${topic.name}`} />
          <Text as="strong">{topic.studied}/{topic.count} từ</Text>
        </Layout>
        <ArrowUpRight className={styles.arrow} size={19} aria-hidden="true" />
      </PaperLink>
    </MotionListItem>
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
        <Text as="strong" lang="en" className={styles.term}>{topic.term}</Text>
      </PaperPanel>
    </MotionListItem>
  );
}

export function TopicSection({ id, topics, meta, action, emptyState }: {
  id: string;
  topics: Topic[];
  meta?: ReactNode;
  action?: ReactNode;
  emptyState?: ReactNode;
}) {
  const folders = [...topics].sort((a, b) => folderOrder[getTopicAppearance(a.name).tone] - folderOrder[getTopicAppearance(b.name).tone]);

  return (
    <ContentSection id={id} title="Học theo chủ đề" meta={meta} action={action}>
      {folders.length ? (
        <List className={styles.folders} role="list">
          {folders.map((topic, index) => <TopicFolder key={topic.id} topic={topic} index={index} />)}
        </List>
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
