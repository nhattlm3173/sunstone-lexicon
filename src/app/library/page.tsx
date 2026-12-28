import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, Progress } from "antd";
import { SiteHeader } from "@/components/site-header";
import { EmptyState } from "@/components/empty-state";
import { getProgress, getTopicSummaries, getVocabulary, requireUser } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const { supabase, user } = await requireUser();
  const [words, progress] = await Promise.all([getVocabulary(supabase), getProgress(supabase, user.id)]);
  const topics = getTopicSummaries(words, progress);

  return <>
    <SiteHeader email={user.email} current="library" />
    <main className="container page-main" id="main-content">
      <div className="page-heading">
        <div>
          <h1>Bộ từ vựng</h1>
          {topics.length > 0 && <p>Mỗi lượt học gồm tối đa 10 từ mới.</p>}
        </div>
      </div>
      {topics.length === 0 ? (
        <EmptyState title="Chưa có chủ đề để học">Chủ đề sẽ xuất hiện ở đây khi bộ từ được bổ sung.</EmptyState>
      ) : (
        <div className="topic-list library-list">
          {topics.map((topic) => (
            <Link key={topic.id} href={`/learn/${topic.id}`}>
              <Card className="topic-card" hoverable variant="outlined">
                <div className="topic-row-name">
                  {topic.name}
                  <Progress aria-hidden="true" percent={Math.round(topic.studied / topic.count * 100)} showInfo={false} strokeColor="#8c3957" railColor="#e9dce1" />
                </div>
                <span className="topic-row-meta">{topic.studied}/{topic.count} đã học</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </main>
  </>;
}
