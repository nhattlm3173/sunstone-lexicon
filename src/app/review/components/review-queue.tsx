'use client';

import { ArrowRight, Bookmark } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { CatalogStatus, noWordMatches } from '@/components/catalog-status';
import { useSearchPage } from '@/components/hooks/use-search-page';
import {
  VocabularyCabinet,
  VocabularyCabinetSkeleton,
  type VocabularyTile,
} from '@/components/vocabulary-cabinet';
import { SearchInput } from '@/components/vocabulary-search';
import { reviewHref } from '@/lib/app-config';
import { ReviewPanel } from './review-panel';
import styles from './review-overview.module.css';

export function ReviewQueue({ userId }: { userId: string }) {
  const search = useSearchPage<VocabularyTile>({
    scope: 'review-words',
    userId,
  });
  const hasWords = search.total > 0 || Boolean(search.query);
  const canReview =
    search.total > 0 && !search.waiting && !search.loading && !search.error;
  const href =
    reviewHref('queue') +
    (search.query ? `&${new URLSearchParams({ q: search.query })}` : '');
  return (
    <ReviewPanel
      id="review-queue-title"
      title="Từ cần ôn lại"
      className={styles.queueDrawer}
      description={
        search.total > 0
          ? `${search.total} từ làm sai hoặc được đánh dấu khó.`
          : undefined
      }
      icon={<Bookmark size={21} aria-hidden="true" />}
      action={
        canReview && (
          <ActionLink
            href={href}
            prefetch={false}
            variant="outline"
            className={styles.queueAction}
          >
            Ôn danh sách này <ArrowRight aria-hidden="true" />
          </ActionLink>
        )
      }
    >
      {hasWords && (
        <SearchInput
          value={search.value}
          onChange={search.setValue}
          busy={search.busy}
          label="Tìm trong từ cần ôn lại"
        />
      )}
      {search.entries.length ? (
        <VocabularyCabinet
          labelledBy="review-queue-title"
          resetKey={search.resetKey}
          words={search.entries}
          paging={search}
        />
      ) : (
        search.loading && <VocabularyCabinetSkeleton />
      )}
      <CatalogStatus
        result={search}
        inCabinet={hasWords || Boolean(search.error)}
        empty={
          search.query
            ? noWordMatches
            : {
                title: 'Chưa có từ cần ôn lại',
                hint: 'Từ làm sai và từ bạn đánh dấu khó sẽ xuất hiện ở đây.',
              }
        }
      />
    </ReviewPanel>
  );
}
