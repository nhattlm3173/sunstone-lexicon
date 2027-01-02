import { notFound } from 'next/navigation';
import { locales } from '@/lib/app-config';
import { publicTopicHref, publicTopics } from '@/lib/public-vocabulary';
import { privateMetadata, publicMetadata } from '@/lib/seo';
import { PublicTopicView } from './components/public-topic-view';

type TopicProps = { params: Promise<{ topicId: string }> };

export function generateStaticParams() {
  return publicTopics.map(({ id }) => ({ topicId: id }));
}

export async function generateMetadata({ params }: TopicProps) {
  const { topicId } = await params;
  const topic = publicTopics.find(({ id }) => id === topicId);
  return topic
    ? publicMetadata(
        publicTopicHref(topic.id),
        `Từ vựng TOEIC chủ đề ${topic.name.toLocaleLowerCase(locales.vietnamese)}`,
        topic.intro,
      )
    : privateMetadata('Không tìm thấy chủ đề');
}

export default async function PublicTopicPage({ params }: TopicProps) {
  const { topicId } = await params;
  const topic = publicTopics.find(({ id }) => id === topicId);
  if (!topic) notFound();
  return <PublicTopicView topic={topic} />;
}
