import { appRoutes, locales } from '@/lib/app-config';
import { topicHref } from '@/lib/vocabulary-path';
import { ArrowRight } from 'lucide-react';
import { AppLink } from '@/components/app-link';
import { ContentSection } from '@/components/content-section';
import { MotionListContent } from '@/components/motion-elements';
import { PaperLink } from '@/components/paper';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { VirtualList } from '@/components/virtual-list/virtual-list';
import { getTopicAppearance } from '@/lib/topic-appearance';
import type { getHomeStats } from '../lib/get-home-stats';
import styles from './dashboard-tickets.module.css';

type TopicTicket = ReturnType<typeof getHomeStats>['tickets'][number];

function StudyTicket({
  ticket,
  index,
}: {
  ticket: TopicTicket;
  index: number;
}) {
  const { tone, detail } = getTopicAppearance(ticket.name);
  const progress =
    ticket.studied === ticket.count
      ? 'Học lại'
      : ticket.studied
        ? 'Học tiếp'
        : 'Bắt đầu học';

  return (
    <MotionListContent className={styles.ticketItem} index={index}>
      <PaperLink
        className={[styles.ticket, styles[detail]].filter(Boolean).join(' ')}
        tone={tone}
        href={topicHref(ticket.id)}
      >
        <Layout className={styles.ticketBody}>
          <Heading as="h3" className={styles.topic}>
            {ticket.name}
          </Heading>
          <Text as="strong" className={styles.term} lang={locales.english}>
            {ticket.term}
          </Text>
          <Text as="p" className={styles.meaning}>
            {ticket.meaning}
          </Text>
        </Layout>
        <Layout className={styles.stub}>
          <Text>
            {ticket.studied}/{ticket.count} từ · {progress}
          </Text>
          <ArrowRight aria-hidden="true" size={17} />
        </Layout>
      </PaperLink>
    </MotionListContent>
  );
}

export function DashboardTickets({ tickets }: { tickets: TopicTicket[] }) {
  return (
    <ContentSection
      id="desk-topics-title"
      title="Mở ngăn học tiếp"
      action={
        <AppLink className="text-link" href={appRoutes.library}>
          Xem cả bộ từ <ArrowRight size={16} aria-hidden="true" />
        </AppLink>
      }
    >
      <VirtualList
        className={styles.tickets}
        labelledBy="desk-topics-title"
        items={tickets}
        estimateRowHeight={205}
        getItemKey={({ id }) => id}
        renderItem={(ticket, index) => (
          <StudyTicket ticket={ticket} index={index} />
        )}
      />
    </ContentSection>
  );
}
