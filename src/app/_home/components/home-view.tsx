import { AppLink as Link } from "@/components/app-link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SiteHeader } from "@/components/site-header";
import { EmptyState } from "@/components/empty-state";
import { PageReady } from "@/components/page-ready";
import type { getTopicSummaries } from "@/lib/data";

type Props = { email?: string; loggedIn: boolean; configured: boolean; wordCount: number; learnedCount: number; dueCount: number; accuracy: string; topics: ReturnType<typeof getTopicSummaries> };

export function HomeView({ email, loggedIn, configured, wordCount, learnedCount, dueCount, accuracy, topics }: Props) {
  return <>
    {loggedIn && <SiteHeader email={email} current="home" />}
    <main className={`container home-main ${loggedIn ? "" : "home-main-guest"}`} id="main-content">
      <PageReady navigationKey="/" />
      {loggedIn ? <>
        <div className="page-heading dashboard-heading"><div><h1>Tổng quan</h1>{wordCount > 0 && dueCount === 0 && <p>Chưa có từ đến hạn ôn.</p>}</div></div>
        {wordCount === 0 ? <EmptyState title="Chưa có từ vựng để học" action={<Link className="button button-primary" href="/demo">Xem thử bài học <ArrowRight size={17} aria-hidden="true" /></Link>}>
          Bạn có thể luyện với từ mẫu trong khi chờ bộ từ.
        </EmptyState> : <>
          {dueCount > 0 && <section className="today-panel" aria-labelledby="today-title"><h2 id="today-title">{dueCount} từ đến hạn ôn</h2><Link className="button button-secondary" href="/review?mode=scheduled">Bắt đầu ôn <ArrowRight size={17} aria-hidden="true" /></Link></section>}
          <section className="metrics" aria-label="Tiến độ học">
            <div><span>Từ đã học</span><strong>{learnedCount}<span> / {wordCount}</span></strong><Progress value={Math.round(learnedCount / wordCount * 100)} aria-label="Tỷ lệ từ đã học" /></div>
            <div><span>Chủ đề</span><strong>{topics.length}</strong></div>
            <div><span>Tỷ lệ trả lời đúng</span><strong>{accuracy}</strong></div>
          </section>
          <section className="content-section" aria-labelledby="topics-title">
            <div className="section-heading"><h2 id="topics-title">Học theo chủ đề</h2>{topics.length > 6 && <Link className="text-link" href="/library">Xem tất cả <ArrowRight size={16} aria-hidden="true" /></Link>}</div>
            <div className="topic-list">{topics.slice(0, 6).map((topic) => <Link key={topic.id} href={`/learn/${topic.id}`}><Card className="topic-card"><CardContent><span className="topic-row-name">{topic.name}</span><span className="topic-row-meta">{topic.studied}/{topic.count} đã học</span><ArrowRight size={18} aria-hidden="true" /></CardContent></Card></Link>)}</div>
          </section>
        </>}
      </> : <section className="welcome" aria-labelledby="welcome-title">
        <h1 id="welcome-title">Từ vựng <span>TOEIC</span></h1>
        <p>Lật thẻ để học nghĩa, tự kiểm tra rồi ôn lại khi đến hạn.</p>
        <div className="welcome-actions"><Link className="button button-primary" href="/demo">Xem thử bài học <ArrowRight size={17} aria-hidden="true" /></Link>{configured && <Link className="welcome-account" href="/login">Đăng nhập để lưu tiến độ</Link>}</div>
      </section>}
    </main>
  </>;
}
