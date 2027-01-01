import { locales, studyConfig } from "@/lib/app-config";
import { ArrowRight, Repeat2 } from "lucide-react";
import { AppLink as Link } from "@/components/app-link";
import { Item } from "@/components/ui/item";
import { List, ListItem } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import type { getConfusionPairModel } from "../lib/get-confusion-pair-model";
import { ReviewPanel } from "./review-panel";
import styles from "./review-overview.module.css";

export function ConfusionPairs({ pairs, available }: { pairs: ReturnType<typeof getConfusionPairModel>; available: boolean }) {
  const emptyDescription = available
    ? `Khi bạn nhầm giữa hai từ hoặc hai nghĩa từ ${studyConfig.minConfusionCount} lần trở lên, cặp đó sẽ xuất hiện ở đây để luyện riêng.`
    : "Chưa tải được các cặp từ hay nhầm.";

  return (
    <ReviewPanel
      id="confusion-pairs-title" title="Cặp từ hay nhầm" tone="orange" className={styles.confusionFolder}
      icon={<Repeat2 size={21} aria-hidden="true" />}
      description={pairs.length === 0 ? emptyDescription : undefined}
    >
      {pairs.length > 0 && (
        <List className={styles.pairs}>
          {pairs.map(({ first, second, sameHeadword, timesChosen, href }) => (
            <ListItem key={href}>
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
            </ListItem>
          ))}
        </List>
      )}
    </ReviewPanel>
  );
}
