'use client';

import {
  appRoutes,
  httpStatus,
  reviewHref,
  studyConfig,
} from '@/lib/app-config';
import {
  useWorkspaceData,
  type Viewer,
} from '@/components/workspace-data/use-workspace-data';
import { WorkspaceDataStatus } from '@/components/workspace-data/workspace-data-view';
import { ArrowRight, Bookmark, CalendarDays, Repeat2, Zap } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { AppLink as Link } from '@/components/app-link';
import { PaperHeading, PaperHero } from '@/components/paper';
import { SignedInPage } from '@/components/signed-in-page';
import { Layout } from '@/components/ui/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/typography';
import type { WorkspaceData } from '@/app/api/workspace/readers';
import { ConfusionPairs } from './confusion-pairs';
import { ReviewCalendar, reviewCalendarStyle } from './review-calendar';
import { ReviewPanel } from './review-panel';
import { ReviewQueue } from './review-queue';
import styles from './review-overview.module.css';

type Review = WorkspaceData['review'];

export function CachedReview({ userId, displayName }: Partial<Viewer>) {
  const { data, error, mutate } = useWorkspaceData(userId ?? '', 'review');
  const review = error?.status === httpStatus.unauthorized ? undefined : data;

  return (
    <SignedInPage
      current="review"
      displayName={displayName}
      navigationKey={appRoutes.review}
      className={styles.main}
    >
      <ReviewHero
        dueCount={review?.dueCount}
        calendar={review?.calendar}
        loading={
          !review && (!error || error.status === httpStatus.unauthorized)
        }
      />
      {review && userId ? (
        <Layout className={styles.stack}>
          <ReviewQueue userId={userId} />
          <ConfusionPairs userId={userId} />
        </Layout>
      ) : (
        <WorkspaceDataStatus
          error={error}
          retry={() => void mutate()}
          label="Đang tải lịch và danh sách ôn…"
          fallback={<ReviewSkeleton />}
        />
      )}
      <ReviewPractice
        learnedCount={review?.learnedCount}
        wordCount={review?.wordCount}
      />
    </SignedInPage>
  );
}

function ReviewSkeleton() {
  return (
    <Layout className={styles.stack}>
      <ReviewPanel
        id="review-queue-loading"
        title="Từ cần ôn lại"
        icon={<Bookmark size={21} />}
        className={styles.queueDrawer}
      >
        <Skeleton className="mt-2 h-4 w-3/4 max-w-80" />
        <Skeleton className="mt-4 h-12" />
      </ReviewPanel>
      <ReviewPanel
        id="confusion-pairs-loading"
        title="Cặp từ hay nhầm"
        tone="orange"
        icon={<Repeat2 size={21} />}
        className={styles.confusionFolder}
      >
        <Skeleton className="mt-2 h-4 w-4/5 max-w-96" />
        <Skeleton className="mt-4 h-12" />
      </ReviewPanel>
    </Layout>
  );
}

function CalendarSkeleton() {
  return (
    <Layout
      className={styles.calendar}
      style={reviewCalendarStyle}
      aria-hidden="true"
    >
      <Layout className={styles.days}>
        {Array.from({ length: studyConfig.reviewCalendarDays }, (_, index) => (
          <Layout className={styles.day} key={index}>
            <Skeleton className="h-3 w-3 bg-inverse-foreground/20 motion-reduce:animate-none" />
            <Layout className={styles.staples} />
            <Skeleton className="h-7 w-5 bg-inverse-foreground/20 motion-reduce:animate-none" />
          </Layout>
        ))}
      </Layout>
      <Skeleton className="mt-3 h-4 w-3/4 max-w-60 bg-inverse-foreground/20 motion-reduce:animate-none" />
    </Layout>
  );
}

function ReviewHero({
  dueCount,
  calendar,
  loading,
}: Partial<Pick<Review, 'dueCount' | 'calendar'>> & { loading: boolean }) {
  return (
    <PaperHero labelledBy="review-title" tone="dark" className={styles.hero}>
      <Layout as="header" className={styles.heroHeader}>
        <Layout className={styles.heroCopy}>
          <Layout className={styles.heroKicker}>
            <CalendarDays size={17} aria-hidden="true" /> <Text>Ôn tập</Text>
          </Layout>
          <PaperHeading as="h1" id="review-title">
            Lịch ghim {studyConfig.reviewCalendarDays} ngày tới
          </PaperHeading>
          {loading && (
            <Skeleton
              className="h-5 w-44 bg-inverse-foreground/20 motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          {dueCount !== undefined && (
            <Text as="p">
              {dueCount
                ? `${dueCount} từ đã tới thời điểm ôn.`
                : 'Chưa có từ đến hạn ôn.'}
            </Text>
          )}
        </Layout>
        {dueCount !== undefined && dueCount > 0 && (
          <ActionLink href={reviewHref('scheduled')} className="paper-action">
            Bắt đầu ôn <ArrowRight aria-hidden="true" />
          </ActionLink>
        )}
      </Layout>
      {calendar && <ReviewCalendar {...calendar} />}
      {loading && <CalendarSkeleton />}
    </PaperHero>
  );
}

function ReviewPractice({
  learnedCount = 0,
  wordCount = 0,
}: Partial<Pick<Review, 'learnedCount' | 'wordCount'>>) {
  const action = (
    <Layout className={styles.practiceActions}>
      <ActionLink href={appRoutes.practice}>
        Chọn lượt luyện <ArrowRight aria-hidden="true" />
      </ActionLink>
      {learnedCount > 0 ? (
        <Link href={reviewHref('practice')} className="text-link">
          Ôn các từ đã học
        </Link>
      ) : (
        wordCount > 0 && (
          <Link href={appRoutes.library} className="text-link">
            Học từ mới
          </Link>
        )
      )}
    </Layout>
  );

  return (
    <ReviewPanel
      id="review-practice-title"
      title="Luyện nhanh"
      tone="blue"
      action={action}
      description="Chọn nhóm từ và số câu cho một lượt trắc nghiệm."
      icon={<Zap size={21} aria-hidden="true" />}
      className={styles.practicePanel}
    />
  );
}
