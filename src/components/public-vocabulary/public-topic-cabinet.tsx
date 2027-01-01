"use client";

import { TopicSection, type CabinetTopic } from "@/components/topic-cards";
import { Layout } from "@/components/ui/layout";
import { useSearchPage } from "@/components/hooks/use-search-page";
import { CatalogStatus } from "@/components/catalog-status";
import type { CatalogPage } from "@/lib/catalog-pagination";
import { useTopicFiling } from "./hooks/use-topic-filing";

export function PublicTopicCabinet({ initialPage }: { initialPage: CatalogPage<CabinetTopic> }) {
  const drawerRef = useTopicFiling();
  const topics = useSearchPage<CabinetTopic>({ scope: "public-folders", initialPage });
  return (
    <Layout ref={drawerRef}>
      <TopicSection id="public-topics-title" topics={topics.entries} paging={topics} meta={`${topics.total} chủ đề`} prerenderAll />
      <CatalogStatus result={topics} />
    </Layout>
  );
}
