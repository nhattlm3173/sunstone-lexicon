import { PaperPanel } from "@/components/paper";
import { Layout } from "@/components/ui/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { CabinetSkeleton } from "@/components/virtual-cabinet";
import folders from "@/components/topic-cards.module.css";
import results from "@/components/vocabulary-list.module.css";

export function FolderSkeleton() {
  return (
    <Layout className={folders.folders}>
      <CabinetSkeleton variant="folders">
        {["lilac", "mint", "blue", "lilac", "mint"].map((tone, index) => (
          <Layout key={index} className={folders.folder} data-paper-tone={tone}>
            <Layout className={folders.back} data-tab={index % 3}>
              <Layout className={folders.tab} />
            </Layout>
            <Layout className={folders.cover}>
              <Skeleton className={index % 2 ? "h-6 w-2/5" : "h-6 w-3/5"} />
              <Skeleton className="my-1 h-3 w-4/5" />
              <Layout className={folders.folderProgress}>
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-14" />
              </Layout>
            </Layout>
          </Layout>
        ))}
      </CabinetSkeleton>
    </Layout>
  );
}

export function SearchResultsSkeleton() {
  return (
    <PaperPanel className={results.panel}>
      {[1, 2, 3, 4].map((row) => (
        <Layout key={row} className={results.row}>
          <Layout className="grid gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/4" />
          </Layout>
          <Skeleton className="h-6 w-20 rounded-full" />
        </Layout>
      ))}
    </PaperPanel>
  );
}
