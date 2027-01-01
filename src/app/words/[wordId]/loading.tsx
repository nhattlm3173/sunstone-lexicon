import { StudyLoading } from '@/components/study-loading';
import { WordProfileSkeleton } from './components/word-profile-skeleton';

export default function Loading() {
  return (
    <StudyLoading label="Đang mở thông tin từ vựng…">
      <WordProfileSkeleton />
    </StudyLoading>
  );
}
