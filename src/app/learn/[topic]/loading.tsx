import { StudyLoading } from '@/components/study-loading';
import { TopicFallback } from './components/topic-overview';

export default function Loading() {
  return (
    <StudyLoading focused label="Đang mở bộ thẻ học…">
      <TopicFallback />
    </StudyLoading>
  );
}
