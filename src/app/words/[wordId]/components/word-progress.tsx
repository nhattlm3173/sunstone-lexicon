import type { ComponentProps } from "react";
import { PaperPanel, PaperTag } from "@/components/paper";
import { StatList } from "@/components/stat-list";
import { Layout } from "@/components/ui/layout";
import { Heading, Text } from "@/components/ui/typography";
import type { getWordProfileModel } from "../lib/get-word-profile-model";
import styles from "./word-profile.module.css";

export function WordProgress({ model }: { model: ReturnType<typeof getWordProfileModel> }) {
  const { stats, dueText, isDue, marked, answeredIncorrectly } = model;
  const items: ComponentProps<typeof StatList>["items"] = [];
  if (stats) {
    items.push(
      { label: "Lượt đúng đã lưu", value: stats.correct_count },
      { label: "Lượt sai đã lưu", value: stats.wrong_count },
    );
    if (dueText) {
      items.push({
        label: <>{isDue ? "Hạn ôn" : "Lịch ôn tiếp theo"} <Text as="small">(giờ Việt Nam)</Text></>,
        value: <Text as="time" dateTime={stats.due_at}>{dueText}</Text>,
        className: styles.dueDate,
      });
    }
  }

  return (
    <PaperPanel as="aside" labelledBy="word-progress" className={styles.progress}>
      <Heading id="word-progress">Tiến độ của bạn</Heading>
      <Layout className={styles.tags}>
        <PaperTag className={stats ? styles.learned : undefined}>{stats ? "Đã học" : "Chưa học"}</PaperTag>
        {isDue && <PaperTag className={styles.due}>Đến hạn ôn</PaperTag>}
        {marked && <PaperTag>Đã đánh dấu</PaperTag>}
        {answeredIncorrectly && <PaperTag>Trả lời sai</PaperTag>}
      </Layout>
      {items.length > 0 && <StatList className={styles.stats} items={items} />}
    </PaperPanel>
  );
}
