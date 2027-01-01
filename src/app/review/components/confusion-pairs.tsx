"use client";

import { ArrowRight, Repeat2 } from "lucide-react";
import { AppLink as Link } from "@/components/app-link";
import { CatalogStatus } from "@/components/catalog-status";
import { useSearchPage } from "@/components/hooks/use-search-page";
import { Item } from "@/components/ui/item";
import { Text } from "@/components/ui/typography";
import { VirtualCabinet } from "@/components/virtual-cabinet";
import { SearchInput } from "@/components/vocabulary-search";
import { locales, studyConfig } from "@/lib/app-config";
import type { CatalogPair } from "@/lib/catalog-data";
import { ReviewPanel } from "./review-panel";
import styles from "./review-overview.module.css";

export function ConfusionPairs({ userId }: { userId: string }) {
  const search = useSearchPage<CatalogPair>({ scope: "confusion-pairs", userId });
  const empty = !search.loading && !search.error && search.entries.length === 0;
  return (
    <ReviewPanel
      id="confusion-pairs-title" title="Cặp từ hay nhầm" tone="orange" className={styles.confusionFolder}
      icon={<Repeat2 size={21} aria-hidden="true" />}
      description={empty && !search.query
        ? `Khi bạn nhầm giữa hai từ hoặc hai nghĩa từ ${studyConfig.minConfusionCount} lần trở lên, cặp đó sẽ xuất hiện ở đây để luyện riêng.`
        : undefined}
    >
      {(search.total > 0 || search.query) && <SearchInput
        value={search.value} onChange={search.setValue} busy={search.busy} label="Tìm cặp từ hay nhầm" placeholder="Ví dụ: order, đơn đặt hàng" />}
      {search.entries.length > 0 && (
        <VirtualCabinet key={search.resetKey} labelledBy="confusion-pairs-title" items={search.entries}
          getItemKey={(pair) => pair.href} estimateRowHeight={64} paging={search}
          renderItem={({ first, second, sameHeadword, timesChosen, href }) => (
            <Item asChild className={styles.pairLink}>
              <Link href={href}>
                <Text>
                  {sameHeadword ? (
                    <Text as="strong"><Text lang={locales.english}>{first.term}</Text> · {first.meaning_vi} / {second.meaning_vi}</Text>
                  ) : (
                    <Text as="strong"><Text lang={locales.english}>{first.term}</Text> và <Text lang={locales.english}>{second.term}</Text></Text>
                  )}
                  <Text as="small">Nhầm {timesChosen} lần</Text>
                </Text>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </Item>
          )} />
      )}
      {empty && search.query && <Text as="p" role="status">Không tìm thấy cặp từ phù hợp.</Text>}
      <CatalogStatus result={search} />
    </ReviewPanel>
  );
}
