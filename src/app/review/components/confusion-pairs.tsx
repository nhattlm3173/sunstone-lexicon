"use client";

import { ArrowRight, Repeat2 } from "lucide-react";
import { AppLink as Link } from "@/components/app-link";
import { CatalogStatus } from "@/components/catalog-status";
import { useSearchPage } from "@/components/hooks/use-search-page";
import { Item } from "@/components/ui/item";
import { Text } from "@/components/ui/typography";
import { useListEnd } from "@/components/hooks/use-list-end";
import { Layout, List, ListItem } from "@/components/ui/layout";
import { LoadMoreError } from "@/components/data-state";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchInput } from "@/components/vocabulary-search";
import { locales, studyConfig } from "@/lib/app-config";
import type { CatalogPair } from "@/lib/catalog-data";
import { ReviewPanel } from "./review-panel";
import styles from "./review-overview.module.css";

export function ConfusionPairs({ userId }: { userId: string }) {
  const search = useSearchPage<CatalogPair>({ scope: "confusion-pairs", userId });
  const { setRoot, setEnd } = useListEnd(search, search.resetKey, search.entries.length);
  return (
    <ReviewPanel
      id="confusion-pairs-title" title="Cặp từ hay nhầm" tone="orange" className={styles.confusionFolder}
      icon={<Repeat2 size={21} aria-hidden="true" />}
    >
      {(search.total > 0 || search.query) && <SearchInput
        value={search.value} onChange={search.setValue} busy={search.busy} label="Tìm cặp từ hay nhầm" placeholder="Ví dụ: order, đơn đặt hàng" />}
      {search.loading && (
        <Layout className={styles.pairShelf} aria-hidden="true">
          <Layout className={styles.pairs}>
            <Skeleton className="h-30 rounded-xl bg-[var(--paper-stock)]" />
            <Skeleton className="h-30 rounded-xl bg-[var(--paper-stock)]" />
          </Layout>
        </Layout>
      )}
      {search.entries.length > 0 && (
        <Layout key={search.resetKey} ref={setRoot} className={styles.pairShelf} role="region" aria-labelledby="confusion-pairs-title" tabIndex={0}>
          <List className={styles.pairs} role="list">
            {search.entries.map(({ first, second, timesChosen, href }) => (
              <ListItem key={href}>
                <Item asChild className={styles.pairLink}>
                  <Link href={href}>
                    <PairWord word={first} />
                    <PairWord word={second} />
                    <Text className={styles.pairFooter}>
                      <Text as="small">Nhầm {timesChosen} lần</Text>
                      <Text as="strong">Luyện cặp này <ArrowRight size={16} aria-hidden="true" /></Text>
                    </Text>
                  </Link>
                </Item>
              </ListItem>
            ))}
          </List>
          {search.hasMore && <Layout ref={setEnd} className="h-px" aria-hidden="true" />}
          {search.retryPage && <LoadMoreError retry={search.retryPage} />}
        </Layout>
      )}
      <CatalogStatus result={search} empty={search.query
        ? { title: "Không tìm thấy cặp từ phù hợp", hint: "Thử một từ hoặc nghĩa khác." }
        : { title: "Chưa có cặp từ hay nhầm", hint: `Khi bạn nhầm giữa hai từ hoặc hai nghĩa từ ${studyConfig.minConfusionCount} lần trở lên, cặp đó sẽ xuất hiện ở đây để luyện riêng.` }}
      />
    </ReviewPanel>
  );
}

function PairWord({ word }: { word: CatalogPair["first"] }) {
  return (
    <Text className={styles.pairWord}>
      <Text as="strong" lang={locales.english}>{word.term}</Text>
      <Text>{word.meaning_vi}</Text>
    </Text>
  );
}
