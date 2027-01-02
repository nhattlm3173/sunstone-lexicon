'use client';

import { appRoutes } from '@/lib/app-config';
import { CatalogStatus } from '@/components/catalog-status';
import { useSearchPage } from '@/components/hooks/use-search-page';
import { SignedInPage } from '@/components/signed-in-page';
import { TopicSection, type CabinetTopic } from '@/components/topic-cards';
import type { Viewer } from '@/components/workspace-data/use-workspace-data';
import { LibrarySearch } from './library-search';
import { FolderSkeleton } from './library-skeletons';

export function LibraryView({ userId, displayName }: Partial<Viewer>) {
  return (
    <SignedInPage
      displayName={displayName}
      current="library"
      navigationKey={appRoutes.library}
    >
      <LibrarySearch userId={userId}>
        <LibraryTopics userId={userId} />
      </LibrarySearch>
    </SignedInPage>
  );
}

function LibraryTopics({ userId }: { userId?: string }) {
  const result = useSearchPage<CabinetTopic>({
    scope: 'library-folders',
    userId,
    enabled: Boolean(userId),
  });
  return (
    <>
      <TopicSection
        id="library-topics"
        restorationKey={userId}
        topics={result.entries}
        paging={result}
        meta={result.total ? `${result.total} chủ đề` : undefined}
        emptyState={
          !userId || result.loading ? (
            <FolderSkeleton />
          ) : result.error ? null : undefined
        }
      />
      <CatalogStatus result={result} />
    </>
  );
}
