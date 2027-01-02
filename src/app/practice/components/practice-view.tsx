'use client';

import type { ReactNode } from 'react';
import { DataState } from '@/components/data-state';
import type { Viewer } from '@/components/workspace-data/use-workspace-data';
import { WorkspaceDataView } from '@/components/workspace-data/workspace-data-view';
import { PaperHeading, PaperPanel } from '@/components/paper';
import { SignedInPage } from '@/components/signed-in-page';
import { Layout } from '@/components/ui/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/typography';
import {
  appRoutes,
  studyConfig,
  type PracticeRoundCount,
} from '@/lib/app-config';
import type { PracticeScope } from '../lib/get-practice-model';
import { PracticeSetup } from './practice-setup';
import { PracticeScopesSkeleton } from './practice-scope-picker';
import styles from './practice-view.module.css';

export function CachedPractice({
  userId,
  displayName,
  topic,
}: Partial<Viewer> & { topic?: string }) {
  return (
    <PracticeFrame
      displayName={displayName}
      navigationKey={`${appRoutes.practice}:${topic ?? ''}`}
    >
      <WorkspaceDataView
        userId={userId}
        view="practice"
        id={topic}
        label="Đang tải nhóm từ…"
        fallback={<PracticeSkeleton />}
      >
        {({ initial, canPractice }) =>
          userId && (
            <PracticeSetup
              key={initial.id}
              userId={userId}
              initialScope={initial}
              canPractice={canPractice}
              initialCount={studyConfig.practiceRoundCounts[0]}
            />
          )
        }
      </WorkspaceDataView>
    </PracticeFrame>
  );
}

function PracticeSkeleton() {
  return (
    <Layout className={styles.setup}>
      <PaperPanel as="section" tone="blue" className={styles.scopePanel}>
        <PaperHeading>Chọn nhóm từ</PaperHeading>
        <Skeleton className="h-5 w-4/5" />
        <PracticeScopesSkeleton />
      </PaperPanel>
      <PaperPanel as="section" tone="lilac" className={styles.roundPanel}>
        <PaperHeading>Số câu</PaperHeading>
        <Layout className="flex flex-wrap gap-2">
          {studyConfig.practiceRoundCounts.map((count, index) => (
            <Skeleton
              key={count}
              className={
                index === 0 ? 'h-11 w-22 rounded-xl' : 'h-11 w-24 rounded-xl'
              }
            />
          ))}
        </Layout>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-11 w-40 rounded-full" />
      </PaperPanel>
    </Layout>
  );
}

function PracticeFrame({
  displayName,
  navigationKey,
  children,
}: {
  displayName?: string;
  navigationKey: string;
  children: ReactNode;
}) {
  return (
    <SignedInPage
      current="practice"
      displayName={displayName}
      className={styles.main}
      navigationKey={navigationKey}
    >
      <Layout as="header" className={styles.intro}>
        <PaperHeading as="h1" id="practice-title">
          Luyện nhanh
        </PaperHeading>
        <Text as="p">
          Chọn nhóm từ cho một lượt trắc nghiệm ngắn. Lượt luyện giữ nguyên lịch
          ôn.
        </Text>
      </Layout>
      {children}
    </SignedInPage>
  );
}

export function PracticeView({
  userId,
  displayName,
  initialScope,
  initialCount,
  canPractice,
  pairUnavailable,
}: {
  userId: string;
  displayName?: string;
  initialScope: PracticeScope;
  initialCount: PracticeRoundCount;
  canPractice: boolean;
  pairUnavailable: boolean;
}) {
  return (
    <PracticeFrame
      displayName={displayName}
      navigationKey={`${appRoutes.practice}:${initialScope.id}:${initialCount}:${pairUnavailable}`}
    >
      {pairUnavailable && canPractice && (
        <PaperPanel tone="apricot">
          <DataState
            heading="h2"
            kind="error"
            title="Cặp từ này không còn sẵn để luyện"
            hint="Bạn có thể chọn một nhóm từ bên dưới."
          />
        </PaperPanel>
      )}
      <PracticeSetup
        key={`${initialScope.id}:${initialCount}`}
        userId={userId}
        initialScope={initialScope}
        canPractice={canPractice}
        initialCount={initialCount}
        pairUnavailable={pairUnavailable}
      />
    </PracticeFrame>
  );
}
