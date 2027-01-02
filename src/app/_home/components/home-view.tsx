'use client';

import { appRoutes, httpStatus } from '@/lib/app-config';
import {
  useWorkspaceData,
  type Viewer,
} from '@/components/workspace-data/use-workspace-data';
import { WorkspaceDataStatus } from '@/components/workspace-data/workspace-data-view';
import { Heading } from '@/components/ui/typography';
import { ArrowRight } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { DataState } from '@/components/data-state';
import { Empty } from '@/components/ui/empty';
import { SignedInPage } from '@/components/signed-in-page';
import type { getHomeStats } from '../lib/get-home-stats';
import { DashboardShortcuts } from './dashboard-shortcuts';
import { DashboardSkeleton } from './dashboard-skeleton';
import { DashboardSummary } from './dashboard-summary';
import { DashboardTickets } from './dashboard-tickets';

export function HomeView({ userId, displayName }: Partial<Viewer>) {
  const { data, error, mutate } = useWorkspaceData(userId ?? '', 'overview');
  const stats = error?.status === httpStatus.unauthorized ? undefined : data;

  return (
    <SignedInPage
      displayName={displayName}
      current="home"
      navigationKey={appRoutes.home}
      layout="container"
      className="home-main dashboard-desk"
    >
      <Heading as="h1" variant="kicker">
        Tổng quan
      </Heading>
      {stats ? (
        <Dashboard {...stats} />
      ) : (
        <WorkspaceDataStatus
          error={error}
          retry={() => void mutate()}
          label="Đang tải tiến độ học…"
          fallback={<DashboardSkeleton />}
        />
      )}
      {stats?.wordCount !== 0 && <DashboardShortcuts />}
    </SignedInPage>
  );
}

function Dashboard({ tickets, ...stats }: ReturnType<typeof getHomeStats>) {
  if (stats.wordCount === 0) {
    return (
      <Empty className="empty-state">
        <DataState
          heading="h2"
          title="Chưa có từ vựng để học"
          hint="Bạn có thể luyện với từ mẫu trong khi chờ bộ từ."
          action={
            <ActionLink href={appRoutes.demo}>
              Xem thử bài học <ArrowRight aria-hidden="true" />
            </ActionLink>
          }
        />
      </Empty>
    );
  }
  return (
    <>
      <DashboardSummary {...stats} />
      <DashboardTickets tickets={tickets} />
    </>
  );
}
