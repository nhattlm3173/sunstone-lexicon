import { locales, reviewHref } from "@/lib/app-config";
import { ArrowRight, Bookmark } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { PaperTag } from "@/components/paper";
import { Item } from "@/components/ui/item";
import { List, ListItem } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import type { ReviewWordReason, Vocabulary } from "@/lib/types";
import { ReviewPanel } from "./review-panel";
import styles from "./review-overview.module.css";

export function ReviewQueue({ words, reasonsByWord }: {
  words: Vocabulary[];
  reasonsByWord: Map<string, Set<ReviewWordReason>>;
}) {
  const description = words.length
    ? `${words.length} từ làm sai hoặc được đánh dấu khó.`
    : "Từ làm sai và từ bạn đánh dấu khó sẽ xuất hiện ở đây.";
  const action = words.length > 0 && (
    <ActionLink href={reviewHref("queue")} variant="outline" className={styles.queueAction}>Ôn danh sách này <ArrowRight aria-hidden="true" /></ActionLink>
  );

  return (
    <ReviewPanel
      id="review-queue-title"
      title="Từ cần ôn lại"
      className={styles.queueDrawer}
      description={description}
      icon={<Bookmark size={21} aria-hidden="true" />}
      action={action}
    >
      {words.length > 0 && (
        <List className={styles.queueList}>
          {words.map((word) => <QueueWord key={word.id} word={word} reasons={reasonsByWord.get(word.id)} />)}
        </List>
      )}
    </ReviewPanel>
  );
}

function QueueWord({ word, reasons }: { word: Vocabulary; reasons?: Set<ReviewWordReason> }) {
  return (
    <Item asChild className={styles.queueRow}>
      <ListItem>
        <Text className={styles.wordLabel}>
          <Text as="strong" lang={locales.english}>{word.term}</Text>
          <Text as="small">{word.meaning_vi}</Text>
        </Text>
        <Text className={styles.reasons}>
          {reasons?.has("incorrect") && <PaperTag className={styles.wrongTag}>Trả lời sai</PaperTag>}
          {reasons?.has("manual") && <PaperTag className={styles.manualTag}>Đã đánh dấu</PaperTag>}
        </Text>
      </ListItem>
    </Item>
  );
}
