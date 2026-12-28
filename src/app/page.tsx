import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, Progress, Statistic } from "antd";
import { SiteHeader } from "@/components/site-header";
import { EmptyState } from "@/components/empty-state";
import { dueWordIds, getProgress, getTopicSummaries, getVocabulary } from "@/lib/data";
import { createClient, isConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = isConfigured ? await createClient() : null;
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const [words, progress] = user && supabase
    ? await Promise.all([getVocabulary(supabase), getProgress(supabase, user.id)])
    : [[], []];
  const learned = new Set(progress.map((item) => item.word_id));
  const due = dueWordIds(progress).size;
  const totalAnswers = progress.reduce((sum, item) => sum + item.correct_count + item.wrong_count, 0);
  const correctAnswers = progress.reduce((sum, item) => sum + item.correct_count, 0);
  const accuracy = totalAnswers > 0 ? `${Math.round(correctAnswers / totalAnswers * 100)}%` : "—";
  const topics = getTopicSummaries(words, progress);

  return <>
    {user && <SiteHeader email={user.email} current="home" />}
    <main className={`container home-main ${user ? "" : "home-main-guest"}`} id="main-content">
      {user ? <>
        <div className="page-heading dashboard-heading">
          <div>
            <h1>Tổng quan</h1>
            {words.length > 0 && due === 0 && <p>Chưa có từ đến hạn ôn.</p>}
          </div>
        </div>
        {words.length === 0 ? (
          <EmptyState
            title="Chưa có từ vựng để học"
            action={<Link className="button button-primary" href="/demo">Xem thử bài học <ArrowRight size={17} aria-hidden="true" /></Link>}
          >
            Bạn có thể luyện với từ mẫu trong khi chờ bộ từ.
          </EmptyState>
        ) : <>
          {due > 0 && <section className="today-panel" aria-labelledby="today-title">
            <h2 id="today-title">{due} từ đến hạn ôn</h2>
            <Link className="button button-secondary" href="/review?mode=scheduled">Bắt đầu ôn <ArrowRight size={17} aria-hidden="true" /></Link>
          </section>}
          <section className="metrics" aria-label="Tiến độ học">
            <div><Statistic title="Từ đã học" value={learned.size} suffix={`/ ${words.length}`} /><Progress percent={words.length ? Math.round(learned.size / words.length * 100) : 0} showInfo={false} strokeColor="#8c3957" railColor="#e9dce1" /></div>
            <div><Statistic title="Chủ đề" value={topics.length} /></div>
            <div><Statistic title="Tỷ lệ trả lời đúng" value={accuracy} /></div>
          </section>
          <section className="content-section" aria-labelledby="topics-title">
            <div className="section-heading"><h2 id="topics-title">Học theo chủ đề</h2>{topics.length > 6 && <Link className="text-link" href="/library">Xem tất cả <ArrowRight size={16} aria-hidden="true" /></Link>}</div>
            <div className="topic-list">{topics.slice(0, 6).map((topic) => <Link key={topic.id} href={`/learn/${topic.id}`}><Card className="topic-card" hoverable variant="outlined"><span className="topic-row-name">{topic.name}</span><span className="topic-row-meta">{topic.studied}/{topic.count} đã học</span><ArrowRight size={18} aria-hidden="true" /></Card></Link>)}</div>
          </section>
        </>}
      </> : <>
        <section className="welcome" aria-labelledby="welcome-title">
          <h1 id="welcome-title">Từ vựng <span>TOEIC</span></h1>
          <p>Lật thẻ để học nghĩa, tự kiểm tra rồi ôn lại khi đến hạn.</p>
          <div className="welcome-actions"><Link className="button button-primary" href="/demo">Xem thử bài học <ArrowRight size={17} aria-hidden="true" /></Link>{isConfigured && <Link className="welcome-account" href="/login">Đăng nhập để lưu tiến độ</Link>}</div>
        </section>
      </>}
    </main>
  </>;
}
