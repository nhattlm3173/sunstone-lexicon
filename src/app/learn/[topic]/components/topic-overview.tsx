import { ArrowRight } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { BackLink } from "@/components/back-link";
import { PaperHeading, PaperHero } from "@/components/paper";
import { SignedInPage } from "@/components/signed-in-page";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { StapleMeter } from "@/components/staple-meter";
import { getTopicAppearance } from "@/lib/topic-appearance";
import type { getTopicWordList } from "../lib/get-topic-model";
import { TopicWordGrid } from "./topic-word-grid";
import styles from "./topic-overview.module.css";

export function TopicOverview({ email, title, studiedCount, words, topicHref }: {
  email?: string;
  title: string;
  studiedCount: number;
  words: ReturnType<typeof getTopicWordList>;
  topicHref: string;
}) {
  const newCount = words.length - studiedCount;
  const { tone, detail } = getTopicAppearance(title);
  const travel = detail === "perforated";

  return (
    <SignedInPage email={email} current="library" navigationKey={topicHref}>
      <PaperHero labelledBy="topic-title" tone={tone} className={styles.hero}>
        <Layout className={styles.heroCopy}>
          <BackLink href="/library" className={styles.back}>Tủ hồ sơ từ</BackLink>
          <PaperHeading as="h1" id="topic-title">{title}</PaperHeading>
          <Text as="p" className={styles.summary}>Đã học {studiedCount}/{words.length} từ{newCount > 0 && ` · Còn ${newCount} từ mới`}</Text>
          <StapleMeter studied={studiedCount} count={words.length} label={`Tiến độ ${title}`} />
          <Layout className={styles.actions}>
            {newCount > 0 && <ActionLink href={`${topicHref}?mode=new`} className={styles.action}>Học {Math.min(newCount, 10)} từ mới <ArrowRight aria-hidden="true" /></ActionLink>}
            {studiedCount > 0 && <>
              <ActionLink href={`${topicHref}?mode=cards`} variant={newCount === 0 ? "default" : "outline"} className={styles.action}>Học lại bằng thẻ</ActionLink>
              <ActionLink href={`${topicHref}?mode=quiz`} variant="outline" className={styles.action}>Ôn trắc nghiệm</ActionLink>
            </>}
          </Layout>
        </Layout>
        <Layout className={travel ? styles.plane : styles.paperArt} aria-hidden="true" />
      </PaperHero>
      <TopicWordGrid title={travel ? "Danh sách hành khách" : "Từ vựng trong chủ đề"} words={words} />
    </SignedInPage>
  );
}
