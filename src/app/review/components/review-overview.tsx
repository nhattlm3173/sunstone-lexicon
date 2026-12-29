import { ArrowRight, CalendarDays, Zap } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { AppLink as Link } from "@/components/app-link";
import { PaperHeading, PaperHero } from "@/components/paper";
import { SignedInPage } from "@/components/signed-in-page";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import type { ReviewWordReason, Vocabulary } from "@/lib/types";
import type { getConfusionPairModel } from "../lib/get-confusion-pair-model";
import type { getReviewCalendar } from "../lib/get-review-calendar";
import { ConfusionPairs } from "./confusion-pairs";
import { ReviewCalendar } from "./review-calendar";
import { ReviewPanel } from "./review-panel";
import { ReviewQueue } from "./review-queue";
import styles from "./review-overview.module.css";

type Props = {
  email?: string;
  wordCount: number;
  learnedCount: number;
  dueCount: number;
  queuedWords: Vocabulary[];
  reasonsByWord: Map<string, Set<ReviewWordReason>>;
  calendar: ReturnType<typeof getReviewCalendar>;
  pairs: ReturnType<typeof getConfusionPairModel>;
  pairsAvailable: boolean;
};

export function ReviewOverview({ email, wordCount, learnedCount, dueCount, queuedWords, reasonsByWord, calendar, pairs, pairsAvailable }: Props) {
  return (
    <SignedInPage current="review" email={email} navigationKey="/review" className={styles.main}>
      <ReviewHero dueCount={dueCount} calendar={calendar} />
      <Layout className={styles.stack}>
        <ReviewQueue words={queuedWords} reasonsByWord={reasonsByWord} />
        <ConfusionPairs pairs={pairs} available={pairsAvailable} />
      </Layout>
      <ReviewPractice learnedCount={learnedCount} wordCount={wordCount} />
    </SignedInPage>
  );
}

function ReviewHero({ dueCount, calendar }: Pick<Props, "dueCount" | "calendar">) {
  return (
    <PaperHero labelledBy="review-title" tone="plum" className={styles.hero}>
      <Layout as="header" className={styles.heroHeader}>
        <Layout className={styles.heroCopy}>
          <Layout className={styles.heroKicker}>
            <CalendarDays size={17} aria-hidden="true" /> <Text>Ôn tập</Text>
          </Layout>
          <PaperHeading as="h1" id="review-title">Lịch ghim 14 ngày tới</PaperHeading>
          <Text as="p">{dueCount ? `${dueCount} từ đã tới thời điểm ôn.` : "Chưa có từ đến hạn ôn."}</Text>
        </Layout>
        {dueCount > 0 && (
          <ActionLink href="/review?mode=scheduled" className="paper-button-lime">
            Bắt đầu ôn <ArrowRight aria-hidden="true" />
          </ActionLink>
        )}
      </Layout>
      <ReviewCalendar {...calendar} />
    </PaperHero>
  );
}

function ReviewPractice({ learnedCount, wordCount }: { learnedCount: number; wordCount: number }) {
  const action = (
    <Layout className={styles.practiceActions}>
      <ActionLink href="/practice">Chọn lượt luyện <ArrowRight aria-hidden="true" /></ActionLink>
      {learnedCount > 0
        ? <Link href="/review?mode=practice" className="text-link">Ôn các từ đã học</Link>
        : wordCount > 0 && <Link href="/library" className="text-link">Học từ mới</Link>}
    </Layout>
  );

  return (
    <ReviewPanel
      id="review-practice-title" title="Luyện nhanh" tone="blue" action={action}
      description="Chọn nhóm từ và số câu cho một lượt trắc nghiệm."
      icon={<Zap size={21} aria-hidden="true" />}
      className={styles.practicePanel}
    />
  );
}
