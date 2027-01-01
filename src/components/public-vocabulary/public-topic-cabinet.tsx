'use client';

import { TopicSection, type CabinetTopic } from '@/components/topic-cards';
import { Layout } from '@/components/ui/layout';
import { useTopicFiling } from './hooks/use-topic-filing';

export function PublicTopicCabinet({ topics }: { topics: CabinetTopic[] }) {
  const drawerRef = useTopicFiling();
  return (
    <Layout ref={drawerRef}>
      <TopicSection
        id="public-topics-title"
        topics={topics}
        meta={`${topics.length} chủ đề`}
        prerenderAll
      />
    </Layout>
  );
}
