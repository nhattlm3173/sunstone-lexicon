import { appRoutes } from '@/lib/app-config';
import { PaperHero, PaperPanel } from '@/components/paper';
import { SignedInPage } from '@/components/signed-in-page';
import { Layout } from '@/components/ui/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkspaceSkeleton } from '@/components/workspace-data/workspace-data-view';
import { WordProgressPanel, WordProgressSkeleton } from './word-progress';
import styles from '@/components/word-profile.module.css';

export function WordProfileSkeleton() {
  return (
    <SignedInPage
      current="library"
      className={styles.main}
      navigationKey={appRoutes.words}
    >
      <WorkspaceSkeleton label="Đang mở thông tin từ vựng…">
        <PaperHero labelledBy="word-title" className={styles.receipt}>
          <Layout className={styles.receiptHeader}>
            <Skeleton className="my-3 h-5 w-1/3" />
            <Skeleton className="h-6 w-12 rounded-full" />
          </Layout>
          <Skeleton
            id="word-title"
            className="mt-4 h-[clamp(2.6rem,9vw,5.8rem)] w-3/5"
          />
          <Skeleton className="mt-3 h-5 w-2/5" />
          <Skeleton className="mt-5 h-4 w-24" />
          <Skeleton className="mt-2 h-7 w-3/4" />
        </PaperHero>
        <Layout className={styles.profileGrid}>
          <Layout className={styles.details}>
            <PaperPanel as="section" className={styles.detailSheet}>
              <Skeleton className="mb-3 h-5 w-16" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="mt-2 h-4 w-4/5" />
            </PaperPanel>
          </Layout>
          <WordProgressPanel>
            <WordProgressSkeleton />
          </WordProgressPanel>
        </Layout>
      </WorkspaceSkeleton>
    </SignedInPage>
  );
}
