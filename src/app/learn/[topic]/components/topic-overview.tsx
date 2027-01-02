'use client';

import { appRoutes, httpStatus, studyConfig } from '@/lib/app-config';
import { ArrowRight } from 'lucide-react';
import { NotFoundView } from '@/app/_not-found/components/not-found-view';
import { ActionLink } from '@/components/action-link';
import { TopicHero } from '@/components/topic-hero';
import { ContentSection } from '@/components/content-section';
import { SignedInPage } from '@/components/signed-in-page';
import { Layout } from '@/components/ui/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/typography';
import { StapleMeter } from '@/components/staple-meter';
import {
  useCachedOverview,
  useWorkspaceData,
  type Viewer,
} from '@/components/workspace-data/use-workspace-data';
import { WorkspaceDataStatus } from '@/components/workspace-data/workspace-data-view';
import { getTopicAppearance } from '@/lib/topic-appearance';
import { topicHref } from '@/lib/vocabulary-path';
import { TopicWordGrid, TopicWordGridSkeleton } from './topic-word-grid';
import styles from '@/components/topic-hero.module.css';
import wordGridStyles from './topic-overview.module.css';

export function TopicFallback() {
  return <CachedTopic userId="" topicId="" />;
}

export function CachedTopic({
  userId,
  displayName,
  topicId,
}: Viewer & { topicId: string }) {
  const overview = useCachedOverview(userId);
  const { data, error, mutate } = useWorkspaceData(userId, 'topic', topicId);
  if (error?.status === httpStatus.notFound) return <NotFoundView />;
  if (error?.status === httpStatus.unauthorized) return null;

  const summary = data
    ? { name: data.title, count: data.count, studied: data.studiedCount }
    : overview?.tickets.find(({ id }) => id === topicId);
  const title = summary?.name ?? 'Bộ từ vựng';
  const { detail } = getTopicAppearance(title);
  const travel = detail === 'perforated';
  const listTitle = travel ? 'Danh sách hành khách' : 'Từ vựng trong chủ đề';

  return (
    <SignedInPage
      displayName={displayName}
      current="library"
      navigationKey={topicHref(topicId)}
    >
      <TopicHero
        title={title}
        backHref={appRoutes.library}
        backLabel="Tủ hồ sơ từ"
      >
        {summary ? (
          <TopicProgress
            topicId={topicId}
            title={title}
            studied={summary.studied}
            count={summary.count}
          />
        ) : (
          !error && (
            <Layout className="w-full text-[var(--ink)]" aria-hidden="true">
              <Skeleton className="my-4 h-5 w-56 max-w-full bg-current/15 motion-reduce:animate-none" />
              <Skeleton className="h-2.5 w-1/2 bg-current/15 motion-reduce:animate-none" />
              <Skeleton className="mt-4 h-11 w-44 max-w-full rounded-full bg-current/15 motion-reduce:animate-none" />
            </Layout>
          )
        )}
      </TopicHero>
      {data ? (
        <TopicWordGrid title={listTitle} userId={userId} topicId={topicId} />
      ) : (
        <ContentSection
          id="topic-words"
          className={wordGridStyles.words}
          title={listTitle}
        >
          <WorkspaceDataStatus
            error={error}
            retry={() => void mutate()}
            label="Đang tải danh sách từ…"
            fallback={<TopicWordGridSkeleton />}
          />
        </ContentSection>
      )}
    </SignedInPage>
  );
}

function TopicProgress({
  title,
  count,
  studied,
  topicId,
}: {
  title: string;
  count: number;
  studied: number;
  topicId: string;
}) {
  const newCount = count - studied;
  return (
    <>
      <Text as="p" className={styles.summary}>
        Đã học {studied}/{count} từ{newCount > 0 && ` · Còn ${newCount} từ mới`}
      </Text>
      <StapleMeter studied={studied} count={count} label={`Tiến độ ${title}`} />
      <Layout className={styles.actions}>
        {newCount > 0 && (
          <ActionLink
            href={topicHref(topicId, 'new')}
            className={styles.action}
          >
            Học {Math.min(newCount, studyConfig.newWordsPerRound)} từ mới{' '}
            <ArrowRight aria-hidden="true" />
          </ActionLink>
        )}
        {studied > 0 && (
          <>
            <ActionLink
              href={topicHref(topicId, 'cards')}
              variant={newCount === 0 ? 'default' : 'outline'}
              className={styles.action}
            >
              Học lại bằng thẻ
            </ActionLink>
            <ActionLink
              href={topicHref(topicId, 'quiz')}
              variant="outline"
              className={styles.action}
            >
              Ôn trắc nghiệm
            </ActionLink>
          </>
        )}
      </Layout>
    </>
  );
}
