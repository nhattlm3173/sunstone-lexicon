import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SessionTopbar } from "@/components/session-topbar";
import { StudySession } from "@/components/study-session";
import { getProgress, getReviewWords, getVocabulary, requireUser } from "@/lib/data";
import { createQuizSeed } from "@/lib/quiz-shuffle";

export const dynamic = "force-dynamic";

const sessionModes = { new: "learn", cards: "cards", quiz: "practice" } as const;

function decodeTopicParam(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default async function LearnPage({ params, searchParams }: {
  params: Promise<{ topic: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const [{ topic: topicParam }, { mode: modeParam }] = await Promise.all([params, searchParams]);
  const mode = modeParam === "new" || modeParam === "cards" || modeParam === "quiz" ? modeParam : undefined;
  const { supabase, user } = await requireUser();
  const [words, progress] = await Promise.all([getVocabulary(supabase), getProgress(supabase, user.id)]);

  // Older links use names. Prefer a literal match before trying to decode a legacy segment.
  const topicIdParam = topicParam.toLowerCase();
  const decodedTopicParam = decodeTopicParam(topicParam);
  const topic = words.find((word) => word.topic_id === topicIdParam)
    ?? words.find((word) => word.topic === topicParam)
    ?? words.find((word) => word.topic === decodedTopicParam)
    ?? words.find((word) => word.legacy_topic === topicParam || word.legacy_topic === decodedTopicParam);
  if (!topic) notFound();
  const topicHref = `/learn/${topic.topic_id}`;
  if (topicParam !== topic.topic_id) redirect(mode ? `${topicHref}?mode=${mode}` : topicHref);
  if (modeParam !== undefined && !mode) redirect(topicHref);

  const topicWords = words.filter((word) => word.topic_id === topic.topic_id);
  const learned = new Set(progress.map((item) => item.word_id));
  const studiedWords = topicWords.filter((word) => learned.has(word.id));
  const newCount = topicWords.length - studiedWords.length;

  if (mode) {
    const sessionWords = mode === "new" ? topicWords.filter((word) => !learned.has(word.id)).slice(0, 10) : studiedWords;
    if (!sessionWords.length) redirect(topicHref);
    const sessionWordIds = new Set(sessionWords.map((word) => word.id));
    const reviewWords = await getReviewWords(supabase, user.id);
    const markedWordIds = reviewWords
      .filter(({ word_id, reason }) => reason === "manual" && sessionWordIds.has(word_id))
      .map(({ word_id }) => word_id);

    return (
      <main className="focused-main" id="main-content">
        <SessionTopbar href={topicHref} />
        <StudySession
          key={`${topic.topic_id}:${mode}`}
          title={topic.topic}
          words={sessionWords}
          pool={words}
          shuffleSeed={createQuizSeed()}
          mode={sessionModes[mode]}
          markedWordIds={markedWordIds}
          returnHref={topicHref}
        />
      </main>
    );
  }

  return <>
    <SiteHeader email={user.email} current="library" />
    <main className="container page-main" id="main-content">
      <div className="page-heading">
        <div>
          <h1>{topic.topic}</h1>
          <p>Đã học {studiedWords.length}/{topicWords.length} từ{newCount > 0 && ` · Còn ${newCount} từ mới`}</p>
        </div>
      </div>
      <section className="empty-state" aria-labelledby="topic-options">
        <h2 id="topic-options">Chọn cách học</h2>
        <div className="complete-actions">
          {newCount > 0 && <Link href={`${topicHref}?mode=new`} className="button button-primary">Học từ mới <ArrowRight size={17} aria-hidden="true" /></Link>}
          {studiedWords.length > 0 && <>
            <Link href={`${topicHref}?mode=cards`} className={`button ${newCount === 0 ? "button-primary" : "button-secondary"}`}>Học lại bằng thẻ</Link>
            <Link href={`${topicHref}?mode=quiz`} className="button button-secondary">Ôn trắc nghiệm</Link>
          </>}
        </div>
      </section>
    </main>
  </>;
}
