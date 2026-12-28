import { AppLink as Link } from "@/components/app-link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SiteHeader } from "@/components/site-header";
import { EmptyState } from "@/components/empty-state";
import { PageReady } from "@/components/page-ready";
import type { getTopicSummaries } from "@/lib/data";

export function LibraryView({ email, topics }: { email?: string; topics: ReturnType<typeof getTopicSummaries> }) {
  return <>
    <SiteHeader email={email} current="library" />
    <main className="container page-main" id="main-content">
      <PageReady navigationKey="/library" />
      <div className="page-heading"><div><h1>Bộ từ vựng</h1>{topics.length > 0 && <p>Mỗi lượt học gồm tối đa 10 từ mới.</p>}</div></div>
      {topics.length === 0 ? <EmptyState title="Chưa có chủ đề để học">Chủ đề sẽ xuất hiện ở đây khi bộ từ được bổ sung.</EmptyState> :
        <div className="topic-list library-list">{topics.map((topic) =>
          <Link key={topic.id} href={`/learn/${topic.id}`}><Card className="topic-card"><CardContent>
            <div className="topic-row-name">{topic.name}<Progress aria-label={`Đã học ${topic.studied} trên ${topic.count} từ`} value={Math.round(topic.studied / topic.count * 100)} /></div>
            <span className="topic-row-meta">{topic.studied}/{topic.count} đã học</span><ArrowRight size={18} aria-hidden="true" />
          </CardContent></Card></Link>
        )}</div>}
    </main>
  </>;
}
