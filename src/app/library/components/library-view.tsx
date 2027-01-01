"use client";

import { appRoutes } from "@/lib/app-config";
import { CatalogStatus } from "@/components/catalog-status";
import { EmptyState } from "@/components/empty-state";
import { useSearchPage } from "@/components/hooks/use-search-page";
import { SignedInPage } from "@/components/signed-in-page";
import { TopicSection, type CabinetTopic } from "@/components/topic-cards";
import type { Viewer } from "@/components/workspace-data/use-workspace-data";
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
  const result = useSearchPage<CabinetTopic>({ scope: "library-folders", userId, enabled: Boolean(userId) });
  return <>
    <TopicSection
      id="library-topics"
      restorationKey={userId}
      topics={result.entries}
      paging={result}
      meta={result.total ? `${result.total} chủ đề` : undefined}
      emptyState={!userId || result.loading ? <FolderSkeleton /> : !result.error &&
        <EmptyState title="Chưa có chủ đề để học">Chủ đề sẽ xuất hiện ở đây khi bộ từ được bổ sung.</EmptyState>}
    />
    <CatalogStatus result={result} />
  </>;
}
