import { StudyLoading } from '@/components/study-loading';
import { CachedPractice } from './components/practice-view';

export default function Loading() {
  return (
    <StudyLoading label="Đang chuẩn bị lượt luyện…">
      <CachedPractice />
    </StudyLoading>
  );
}
