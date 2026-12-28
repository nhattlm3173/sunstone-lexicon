import { AppLink as Link } from "@/components/app-link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { PageReady } from "@/components/page-ready";

export function TopicOverview({ email, title, studiedCount, totalCount, topicHref }: { email?: string; title: string; studiedCount: number; totalCount: number; topicHref: string }) {
  const newCount = totalCount - studiedCount;
  return <>
    <SiteHeader email={email} current="library" />
    <main className="container page-main" id="main-content">
      <PageReady navigationKey={topicHref} />
      <div className="page-heading"><div><h1>{title}</h1><p>Đã học {studiedCount}/{totalCount} từ{newCount > 0 && ` · Còn ${newCount} từ mới`}</p></div></div>
      <section className="empty-state" aria-labelledby="topic-options">
        <h2 id="topic-options">Chọn cách học</h2>
        <div className="complete-actions">
          {newCount > 0 && <Link href={`${topicHref}?mode=new`} className="button button-primary">Học từ mới <ArrowRight size={17} aria-hidden="true" /></Link>}
          {studiedCount > 0 && <>
            <Link href={`${topicHref}?mode=cards`} className={`button ${newCount === 0 ? "button-primary" : "button-secondary"}`}>Học lại bằng thẻ</Link>
            <Link href={`${topicHref}?mode=quiz`} className="button button-secondary">Ôn trắc nghiệm</Link>
          </>}
        </div>
      </section>
    </main>
  </>;
}
