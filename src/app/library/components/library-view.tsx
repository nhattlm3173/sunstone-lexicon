"use client";

import { appRoutes, httpStatus, locales } from "@/lib/app-config";
import { EmptyState } from "@/components/empty-state";
import { SignedInPage } from "@/components/signed-in-page";
import { TopicSection } from "@/components/topic-cards";
import { useWorkspaceData, type Viewer } from "@/components/workspace-data/use-workspace-data";
import { WorkspaceDataStatus } from "@/components/workspace-data/workspace-data-view";
import { LibrarySearch } from "./library-search";
import { FolderSkeleton } from "./library-skeletons";

export function LibraryView({ userId, email }: Partial<Viewer>) {
  return (
    <SignedInPage email={email} current="library" navigationKey={appRoutes.library}>
      <LibrarySearch userId={userId}>
        <LibraryTopics userId={userId} />
      </LibrarySearch>
    </SignedInPage>
  );
}

function LibraryTopics({ userId }: { userId?: string }) {
  const { data, error, mutate } = useWorkspaceData(userId ?? "", "overview");
  const topics = data && error?.status !== httpStatus.unauthorized
    ? [...data.tickets].sort((a, b) => a.name.localeCompare(b.name, locales.vietnamese))
    : undefined;

  return (
    <TopicSection
      id="library-topics"
      restorationKey={userId}
      topics={topics ?? []}
      meta={topics?.length ? `${topics.length} chủ đề` : undefined}
      emptyState={topics
        ? <EmptyState title="Chưa có chủ đề để học">Chủ đề sẽ xuất hiện ở đây khi bộ từ được bổ sung.</EmptyState>
        : <WorkspaceDataStatus label="Đang xếp bộ từ vựng…" fallback={<FolderSkeleton />} error={error} retry={() => void mutate()} />}
    />
  );
}
