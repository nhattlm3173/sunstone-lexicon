import type { ComponentProps, ReactNode } from 'react';
import { PaperPanel, PaperTag } from '@/components/paper';
import { StatList } from '@/components/stat-list';
import { Layout } from '@/components/ui/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Heading, Text } from '@/components/ui/typography';
import type { getWordProfileModel } from '../lib/get-word-profile-model';
import styles from '@/components/word-profile.module.css';

export function WordProgressPanel({
  multiple,
  children,
}: {
  multiple?: boolean;
  children: ReactNode;
}) {
  return (
    <PaperPanel
      as="aside"
      labelledBy="word-progress"
      className={styles.progress}
    >
      <Heading id="word-progress">
        {multiple ? 'Tiến độ nghĩa này' : 'Tiến độ của bạn'}
      </Heading>
      {children}
    </PaperPanel>
  );
}

export function WordProgressSkeleton() {
  return (
    <>
      <Skeleton className="mt-3 h-6 w-20 rounded-full" />
      <Layout className={styles.stats}>
        <Layout>
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-6" />
        </Layout>
        <Layout>
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-5 w-6" />
        </Layout>
      </Layout>
    </>
  );
}

export function WordProgress({
  model,
}: {
  model: ReturnType<typeof getWordProfileModel>;
}) {
  const { stats, dueText, isDue, marked, answeredIncorrectly } = model;
  const items: ComponentProps<typeof StatList>['items'] = [];
  if (stats) {
    items.push(
      { label: 'Lượt đúng đã lưu', value: stats.correct_count },
      { label: 'Lượt sai đã lưu', value: stats.wrong_count },
    );
    if (dueText) {
      items.push({
        label: (
          <>
            {isDue ? 'Hạn ôn' : 'Lịch ôn tiếp theo'}{' '}
            <Text as="small">(giờ Việt Nam)</Text>
          </>
        ),
        value: (
          <Text as="time" dateTime={stats.due_at}>
            {dueText}
          </Text>
        ),
        className: styles.dueDate,
      });
    }
  }

  return (
    <>
      <Layout className={styles.tags}>
        <PaperTag tone={stats ? 'studied' : undefined}>
          {stats ? 'Đã học' : 'Chưa học'}
        </PaperTag>
        {isDue && <PaperTag tone="due">Đến hạn ôn</PaperTag>}
        {marked && <PaperTag tone="marked">Đã đánh dấu</PaperTag>}
        {answeredIncorrectly && (
          <PaperTag tone="incorrect">Trả lời sai</PaperTag>
        )}
      </Layout>
      {items.length > 0 && <StatList className={styles.stats} items={items} />}
    </>
  );
}
