"use client";

import { ArrowRight } from "lucide-react";
import { NotFoundView } from "@/app/_not-found/components/not-found-view";
import { ActionLink } from "@/components/action-link";
import { BackLink } from "@/components/back-link";
import { ContentSection } from "@/components/content-section";
import { PaperHeading, PaperHero } from "@/components/paper";
import { SignedInPage } from "@/components/signed-in-page";
import { Layout } from "@/components/ui/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/typography";
import { StapleMeter } from "@/components/staple-meter";
import { useCachedOverview, useWorkspaceData, type Viewer } from "@/components/workspace-data/use-workspace-data";
import { WorkspaceDataStatus } from "@/components/workspace-data/workspace-data-view";
import { getTopicAppearance } from "@/lib/topic-appearance";
import { TopicWordGrid, TopicWordGridSkeleton } from "./topic-word-grid";
import styles from "./topic-overview.module.css";

export function TopicFallback() {
  return <CachedTopic userId="" topicId="" />;
}

export function CachedTopic({ userId, email, topicId }: Viewer & { topicId: string }) {
  const overview = useCachedOverview(userId);
  const { data, error, mutate } = useWorkspaceData(userId, "topic", topicId);
  if (error?.status === 404) return <NotFoundView />;
  if (error?.status === 401) return null;

  const summary = data
    ? { name: data.title, count: data.words.length, studied: data.studiedCount }
    : overview?.tickets.find(({ id }) => id === topicId);
  const topicHref = `/learn/${topicId}`;
  const title = summary?.name ?? "Bộ từ vựng";
  const { tone, detail } = getTopicAppearance(title);
  const travel = detail === "perforated";
  const listTitle = travel ? "Danh sách hành khách" : "Từ vựng trong chủ đề";

  return (
    <SignedInPage email={email} current="library" navigationKey={topicHref}>
      <PaperHero labelledBy="topic-title" tone={tone} className={styles.hero}>
        <Layout className={styles.heroCopy}>
          <BackLink href="/library" prefetch={true} className={styles.back}>Tủ hồ sơ từ</BackLink>
          <PaperHeading as="h1" id="topic-title">{title}</PaperHeading>
          {summary ? <TopicProgress topicHref={topicHref} title={title} studied={summary.studied} count={summary.count} /> : !error && (
            <Layout className="w-full text-[var(--paper-plum)]" aria-hidden="true">
              <Skeleton className="my-4 h-5 w-56 max-w-full bg-current/15 motion-reduce:animate-none" />
              <Skeleton className="h-2.5 w-1/2 bg-current/15 motion-reduce:animate-none" />
              <Skeleton className="mt-4 h-11 w-44 max-w-full rounded-full bg-current/15 motion-reduce:animate-none" />
            </Layout>
          )}
        </Layout>
        <Layout className={travel ? styles.plane : styles.paperArt} aria-hidden="true" />
      </PaperHero>
      {data ? <TopicWordGrid title={listTitle} words={data.words} /> : (
        <ContentSection id="topic-words" className={styles.words} title={listTitle}>
          <WorkspaceDataStatus
            error={error} retry={() => void mutate()} label="Đang tải danh sách từ…"
            fallback={<TopicWordGridSkeleton />}
          />
        </ContentSection>
      )}
    </SignedInPage>
  );
}

function TopicProgress({ title, count, studied, topicHref }: {
  title: string;
  count: number;
  studied: number;
  topicHref: string;
}) {
  const newCount = count - studied;
  return <>
    <Text as="p" className={styles.summary}>Đã học {studied}/{count} từ{newCount > 0 && ` · Còn ${newCount} từ mới`}</Text>
    <StapleMeter studied={studied} count={count} label={`Tiến độ ${title}`} />
    <Layout className={styles.actions}>
      {newCount > 0 && <ActionLink href={`${topicHref}?mode=new`} className={styles.action}>Học {Math.min(newCount, 10)} từ mới <ArrowRight aria-hidden="true" /></ActionLink>}
      {studied > 0 && <>
        <ActionLink href={`${topicHref}?mode=cards`} variant={newCount === 0 ? "default" : "outline"} className={styles.action}>Học lại bằng thẻ</ActionLink>
        <ActionLink href={`${topicHref}?mode=quiz`} variant="outline" className={styles.action}>Ôn trắc nghiệm</ActionLink>
      </>}
    </Layout>
  </>;
}
