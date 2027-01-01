import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/ui/layout';
import { Progress } from '@/components/ui/progress';
import { Heading, Text } from '@/components/ui/typography';

type Props = {
  title: string;
  position: number;
  wordCount: number;
  progress: number;
  unit: 'Từ' | 'Thẻ';
  bookmark?: {
    marked: boolean;
    pending: boolean;
    error: boolean;
    toggle: () => void;
  };
};

export function SessionHeading({
  title,
  position,
  wordCount,
  progress,
  unit,
  bookmark,
}: Props) {
  return (
    <Layout className="session-context">
      <Layout className="session-heading">
        <Heading as={unit === 'Thẻ' ? 'h2' : 'h1'} id="session-title">
          {title}
        </Heading>
        <Layout className="session-heading-actions">
          <Text className="session-count">
            {unit} {position} / {wordCount}
          </Text>
          {bookmark && (
            <Button
              variant="ghost"
              className="session-mark"
              aria-pressed={bookmark.marked}
              aria-label="Đánh dấu từ khó"
              title={
                bookmark.marked
                  ? 'Bỏ đánh dấu từ khó'
                  : 'Thêm vào Từ cần ôn lại'
              }
              disabled={bookmark.pending}
              onClick={bookmark.toggle}
            >
              {bookmark.marked ? (
                <BookmarkCheck size={18} aria-hidden="true" />
              ) : (
                <Bookmark size={18} aria-hidden="true" />
              )}{' '}
              Từ khó
            </Button>
          )}
        </Layout>
      </Layout>
      {bookmark?.error && (
        <Text as="p" className="session-mark-error" role="status">
          Chưa cập nhật được dấu từ khó. Hãy thử lại.
        </Text>
      )}
      <Progress value={progress} aria-label="Tiến độ lượt học" />
    </Layout>
  );
}
