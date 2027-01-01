"use client";

import type { ReactNode } from "react";
import type { Viewer } from "@/components/workspace-data/use-workspace-data";
import { WorkspaceDataView } from "@/components/workspace-data/workspace-data-view";
import { PaperHeading, PaperPanel } from "@/components/paper";
import { SignedInPage } from "@/components/signed-in-page";
import { Layout } from "@/components/ui/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/typography";
import { appRoutes, studyConfig, type PracticeRoundCount } from "@/lib/app-config";
import type { PracticeScope } from "../lib/get-practice-model";
import { PracticeSetup } from "./practice-setup";
import styles from "./practice-view.module.css";

export function CachedPractice({ userId, email, topic }: Partial<Viewer> & { topic?: string }) {
  return (
    <PracticeFrame email={email} navigationKey={`${appRoutes.practice}:${topic ?? ""}`}>
      <WorkspaceDataView userId={userId} view="practice" label="Đang tải nhóm từ…" fallback={<PracticeSkeleton />}>
        {({ scopes, initialScope }) => {
          const selected = scopes.find((scope) => scope.kind === "topic" && scope.id === topic)?.id ?? initialScope;
          return <PracticeSetup key={selected} scopes={scopes} initialScope={selected} initialCount={studyConfig.practiceRoundCounts[0]} />;
        }}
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
        <Layout className="grid gap-1.5">
          {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-11 rounded-xl" />)}
        </Layout>
      </PaperPanel>
      <PaperPanel as="section" tone="lilac" className={styles.roundPanel}>
        <PaperHeading>Số câu</PaperHeading>
        <Layout className="flex flex-wrap gap-2">
          {studyConfig.practiceRoundCounts.map((count, index) => (
            <Skeleton key={count} className={index === 0 ? "h-11 w-22 rounded-xl" : "h-11 w-24 rounded-xl"} />
          ))}
        </Layout>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-11 w-40 rounded-full" />
      </PaperPanel>
    </Layout>
  );
}

function PracticeFrame({ email, navigationKey, children }: { email?: string; navigationKey: string; children: ReactNode }) {
  return (
    <SignedInPage current="practice" email={email} className={styles.main} navigationKey={navigationKey}>
      <Layout as="header" className={styles.intro}>
        <PaperHeading as="h1" id="practice-title">Luyện nhanh</PaperHeading>
        <Text as="p">Chọn nhóm từ cho một lượt trắc nghiệm ngắn. Lượt luyện giữ nguyên lịch ôn.</Text>
      </Layout>
      {children}
    </SignedInPage>
  );
}

export function PracticeView({ email, scopes, initialScope, initialCount, pairUnavailable }: {
  email?: string;
  scopes: PracticeScope[];
  initialScope: string;
  initialCount: PracticeRoundCount;
  pairUnavailable: boolean;
}) {
  return (
    <PracticeFrame email={email} navigationKey={`${appRoutes.practice}:${initialScope}:${initialCount}:${pairUnavailable}`}>
      {pairUnavailable && (
        <PaperPanel tone="apricot" className={styles.unavailable}>
          <Text as="p">Cặp từ này không còn sẵn để luyện. Bạn có thể chọn một nhóm từ bên dưới.</Text>
        </PaperPanel>
      )}
      <PracticeSetup key={`${initialScope}:${initialCount}`} scopes={scopes} initialScope={initialScope} initialCount={initialCount} />
    </PracticeFrame>
  );
}
