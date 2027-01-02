import { StudyLoading } from '@/components/study-loading';
import { LibraryView } from './components/library-view';

export default function Loading() {
  return (
    <StudyLoading label="Đang xếp bộ từ vựng…">
      <LibraryView />
    </StudyLoading>
  );
}
