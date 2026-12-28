import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SessionTopbar } from "@/components/session-topbar";
import { StudySession } from "@/components/study-session";
import { dueWordIds, getProgress, getReviewWords, getVocabulary, requireUser } from "@/lib/data";
import { createQuizSeed } from "@/lib/quiz-shuffle";
import type { ReviewWordReason } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[]; topic?: string | string[] }>;
}) {
  const query = await searchParams;
  const { supabase, user } = await requireUser();
  const [words, progress, reviewWords] = await Promise.all([
    getVocabulary(supabase),
    getProgress(supabase, user.id),
    getReviewWords(supabase, user.id),
  ]);

  const mode = query.mode === "scheduled" || query.mode === "queue" || query.mode === "practice" ? query.mode : undefined;
  if (mode === "practice" && typeof query.topic === "string") {
    const topic = words.find((word) => word.topic_id === query.topic || word.topic === query.topic || word.legacy_topic === query.topic);
    if (topic) redirect(`/learn/${topic.topic_id}?mode=quiz`);
    redirect("/review?mode=practice");
  }

  const lastReviewed = new Map(progress.map((item) => [
    item.word_id,
    item.last_reviewed_at ? Date.parse(item.last_reviewed_at) : 0,
  ]));
  const learnedWords = words.filter((word) => lastReviewed.has(word.id));
  const dueIds = dueWordIds(progress);
  const dueWords = words.filter((word) => dueIds.has(word.id));
  const reasonsByWord = new Map<string, Set<ReviewWordReason>>();
  for (const row of reviewWords) {
    const reasons = reasonsByWord.get(row.word_id) ?? new Set<ReviewWordReason>();
    reasons.add(row.reason);
    reasonsByWord.set(row.word_id, reasons);
  }
  const queuedWords = words
    .filter((word) => reasonsByWord.has(word.id))
    .sort((a, b) => a.term.localeCompare(b.term, "en"));

  if (mode) {
    const sessionWords = {
      scheduled: dueWords.slice(0, 20),
      queue: queuedWords,
      practice: learnedWords
        .sort((a, b) => (lastReviewed.get(b.id) ?? 0) - (lastReviewed.get(a.id) ?? 0))
        .slice(0, 20),
    }[mode];
    if (!sessionWords.length) redirect("/review");
    const title = {
      scheduled: "Ôn theo lịch",
      queue: "Từ cần ôn lại",
      practice: "Ôn các từ đã học",
    }[mode];
    return (
      <main className="focused-main" id="main-content">
        <SessionTopbar href="/review" />
        <StudySession
          key={mode}
          title={title}
          mode={mode === "scheduled" ? "review" : mode}
          words={sessionWords}
          pool={words}
          shuffleSeed={createQuizSeed()}
          markedWordIds={sessionWords.filter((word) => reasonsByWord.get(word.id)?.has("manual")).map((word) => word.id)}
          returnHref="/review"
        />
      </main>
    );
  }

  const hasReview = dueWords.length > 0 || queuedWords.length > 0;
  return <>
    <SiteHeader email={user.email} current="review" />
    <main className="container page-main" id="main-content">
      <div className="page-heading"><h1>Ôn tập</h1></div>
      <div className="review-overview">
        <section className="review-panel" aria-labelledby="scheduled-review-title">
          <div className="review-panel-heading">
            <div>
              <h2 id="scheduled-review-title">Ôn theo lịch</h2>
              <p>{dueWords.length ? `${dueWords.length} từ đã tới thời điểm ôn.` : "Chưa có từ đến hạn ôn."}</p>
            </div>
            {dueWords.length > 0 && (
              <Link href="/review?mode=scheduled" className="button button-primary">
                Bắt đầu ôn <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>

        <section className="review-panel" aria-labelledby="review-queue-title">
          <div className="review-panel-heading">
            <div>
              <h2 id="review-queue-title">Từ cần ôn lại</h2>
              <p>{queuedWords.length
                ? `${queuedWords.length} từ làm sai hoặc được đánh dấu khó.`
                : "Từ làm sai và từ bạn đánh dấu khó sẽ xuất hiện ở đây."}</p>
            </div>
            {queuedWords.length > 0 && (
              <Link href="/review?mode=queue" className={`button ${dueWords.length ? "button-secondary" : "button-primary"}`}>
                Ôn danh sách này <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
          </div>
          {queuedWords.length > 0 && (
            <ul className="review-word-list">
              {queuedWords.map((word) => {
                const reasons = reasonsByWord.get(word.id);
                return (
                  <li key={word.id}>
                    <div className="review-word-label">
                      <strong lang="en">{word.term}</strong>
                      <small>{word.topic}</small>
                    </div>
                    <div className="review-word-reasons">
                      {reasons?.has("incorrect") && <span>Trả lời sai</span>}
                      {reasons?.has("manual") && <span>Đã đánh dấu</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {learnedWords.length > 0 ? (
          <Link href="/review?mode=practice" className={hasReview ? "text-link" : "button button-primary"}>
            Ôn các từ đã học <ArrowRight size={17} aria-hidden="true" />
          </Link>
        ) : words.length > 0 && !hasReview && (
          <Link href="/library" className="button button-primary">Học từ mới <ArrowRight size={17} aria-hidden="true" /></Link>
        )}
      </div>
    </main>
  </>;
}
