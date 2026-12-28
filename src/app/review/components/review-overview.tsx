import { AppLink as Link } from "@/components/app-link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { PageReady } from "@/components/page-ready";
import type { ReviewWordReason, Vocabulary } from "@/lib/types";

type Props = { email?: string; wordCount: number; learnedCount: number; dueCount: number; queuedWords: Vocabulary[]; reasonsByWord: Map<string, Set<ReviewWordReason>> };

export function ReviewOverview({ email, wordCount, learnedCount, dueCount, queuedWords, reasonsByWord }: Props) {
  const hasReview = dueCount > 0 || queuedWords.length > 0;
  return <>
    <SiteHeader email={email} current="review" />
    <main className="container page-main" id="main-content">
      <PageReady navigationKey="/review" />
      <div className="page-heading"><h1>Ôn tập</h1></div>
      <div className="review-overview">
        <section className="review-panel" aria-labelledby="scheduled-review-title">
          <div className="review-panel-heading"><div>
            <h2 id="scheduled-review-title">Ôn theo lịch</h2>
            <p>{dueCount ? `${dueCount} từ đã tới thời điểm ôn.` : "Chưa có từ đến hạn ôn."}</p>
          </div>{dueCount > 0 && <Link href="/review?mode=scheduled" className="button button-primary">Bắt đầu ôn <ArrowRight size={17} aria-hidden="true" /></Link>}</div>
        </section>
        <section className="review-panel" aria-labelledby="review-queue-title">
          <div className="review-panel-heading"><div>
            <h2 id="review-queue-title">Từ cần ôn lại</h2>
            <p>{queuedWords.length ? `${queuedWords.length} từ làm sai hoặc được đánh dấu khó.` : "Từ làm sai và từ bạn đánh dấu khó sẽ xuất hiện ở đây."}</p>
          </div>{queuedWords.length > 0 && <Link href="/review?mode=queue" className={`button ${dueCount ? "button-secondary" : "button-primary"}`}>Ôn danh sách này <ArrowRight size={17} aria-hidden="true" /></Link>}</div>
          {queuedWords.length > 0 && <ul className="review-word-list">{queuedWords.map((word) => {
            const reasons = reasonsByWord.get(word.id);
            return <li key={word.id}><div className="review-word-label"><strong lang="en">{word.term}</strong><small>{word.topic}</small></div>
              <div className="review-word-reasons">{reasons?.has("incorrect") && <span>Trả lời sai</span>}{reasons?.has("manual") && <span>Đã đánh dấu</span>}</div></li>;
          })}</ul>}
        </section>
        {learnedCount > 0 ? <Link href="/review?mode=practice" className={hasReview ? "text-link" : "button button-primary"}>Ôn các từ đã học <ArrowRight size={17} aria-hidden="true" /></Link>
          : wordCount > 0 && !hasReview && <Link href="/library" className="button button-primary">Học từ mới <ArrowRight size={17} aria-hidden="true" /></Link>}
      </div>
    </main>
  </>;
}
