import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Progress, ReviewWord, Vocabulary } from "@/lib/types";

type VocabularyRow = Omit<Vocabulary, "legacy_topic"> & { topic_record: unknown };
type TopicSummary = { id: string; name: string; count: number; studied: number; terms: string[] };

export async function requireUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return { supabase, user };
}

export async function getVocabulary(supabase: Awaited<ReturnType<typeof createClient>>) {
  const all: Vocabulary[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase
      .from("vocabulary")
      .select("id,key,term,part_of_speech,meaning_vi,example_en,example_vi,ipa,collocation,topic,topic_id,topic_record:vocabulary_topics(id,name),level,source_title,source_url,source_license")
      .order("id", { ascending: true })
      .range(offset, offset + 999);
    if (error) throw new Error("Không tải được bộ từ.");
    for (const { topic_record: topic, topic: legacyTopic, ...word } of (data ?? []) as VocabularyRow[]) {
      if (
        typeof word.topic_id !== "string" || !topic || typeof topic !== "object" || Array.isArray(topic) ||
        !("id" in topic) || topic.id !== word.topic_id ||
        !("name" in topic) || typeof topic.name !== "string" || !topic.name.trim()
      ) {
        throw new Error("Không tải được chủ đề của từ vựng.");
      }
      all.push({ ...word, topic: topic.name, legacy_topic: legacyTopic });
    }
    if (!data || data.length < 1000) break;
  }
  return all;
}

export async function getProgress(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const all: Progress[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase
      .from("user_word_progress")
      .select("word_id,user_id,repetitions,interval_days,due_at,correct_count,wrong_count,last_reviewed_at")
      .eq("user_id", userId)
      .order("word_id", { ascending: true })
      .range(offset, offset + 999);
    if (error) throw new Error(`Không tải được tiến độ: ${error.message}`);
    all.push(...((data ?? []) as Progress[]));
    if (!data || data.length < 1000) break;
  }
  return all;
}

export async function getReviewWords(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const all: ReviewWord[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase
      .from("user_review_words")
      .select("word_id,reason,added_at")
      .eq("user_id", userId)
      .order("word_id", { ascending: true })
      .order("reason", { ascending: true })
      .range(offset, offset + 999);
    if (error) throw new Error("Không tải được danh sách từ cần ôn.");
    all.push(...((data ?? []) as ReviewWord[]));
    if (!data || data.length < 1000) break;
  }
  return all;
}

export function getTopicSummaries(words: Vocabulary[], progress: Progress[]) {
  const learned = new Set(progress.map((item) => item.word_id));
  const topics = new Map<string, TopicSummary>();
  for (const word of words) {
    const topic = topics.get(word.topic_id) ?? { id: word.topic_id, name: word.topic, count: 0, studied: 0, terms: [] };
    topic.count++;
    if (learned.has(word.id)) topic.studied++;
    if (topic.terms.length < 4) topic.terms.push(word.term);
    topics.set(topic.id, topic);
  }
  return [...topics.values()].sort((a, b) => a.name.localeCompare(b.name, "vi"));
}

export function dueWordIds(progress: Progress[], now = Date.now()) {
  return new Set(progress.filter((item) => new Date(item.due_at).getTime() <= now).map((item) => item.word_id));
}
