import { listPublicFolders } from '@/lib/public-vocabulary';
import { PublicTopicCabinet } from './public-topic-cabinet';

export function TopicPreviewSection() {
  return <PublicTopicCabinet topics={listPublicFolders()} />;
}
