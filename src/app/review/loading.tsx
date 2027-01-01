import { StudyLoading } from '@/components/study-loading';
import { CachedReview } from './components/review-overview';

export default function Loading() {
  return (
    <StudyLoading label="Đang chuẩn bị lượt ôn…">
      <CachedReview />
    </StudyLoading>
  );
}
