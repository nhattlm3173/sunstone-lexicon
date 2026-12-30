import { redirect } from "next/navigation";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Progress, ReviewWord, Vocabulary } from "@/lib/types";

type VocabularyRow = Omit<Vocabulary, "legacy_topic"> & { topic_record: unknown };
type TopicSummary = { id: string; name: string; count: number; studied: number; terms: string[] };
const vocabularyColumns = "id,key,term,part_of_speech,meaning_vi,example_en,example_vi,ipa,collocation,topic,topic_id,topic_record:vocabulary_topics(id,name),level,source_title,source_url,source_license";

export async function requireUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return { supabase, user };
}

type VocabularyCache = {
  project: string;
  snapshot?: { words: Vocabulary[]; refreshAt: number; expiresAt: number };
  loading?: Promise<Vocabulary[]>;
};

// One project per process, shared across route bundles. Callers authenticate
// first. Only published words and topics have identical read access for everyone
// signed in. Never include a client, session or learner-specific data here.
const server = globalThis as typeof globalThis & { toeicVocabulary?: VocabularyCache };
const freshFor = 5 * 60_000;
const maxAge = 10 * 60_000;

export async function getVocabulary(supabase: Awaited<ReturnType<typeof createClient>>) {
  const project = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!project) return loadVocabulary(supabase);
  if (server.toeicVocabulary?.project !== project) server.toeicVocabulary = { project };
  const cache = server.toeicVocabulary;

  function refresh() {
    cache.loading ??= loadVocabulary(supabase)
      .then((words) => {
        const now = Date.now();
        cache.snapshot = { words, refreshAt: now + freshFor, expiresAt: now + maxAge };
        return words;
      })
      .finally(() => { delete cache.loading; });
    return cache.loading;
  }

  const { snapshot } = cache;
  const now = Date.now();
  if (!snapshot || now >= snapshot.expiresAt) return (await refresh()).slice();
  if (!cache.loading && now >= snapshot.refreshAt) {
    // Throttle retries if the callback fails or the host drops background work.
    snapshot.refreshAt = now + 30_000;
    after(async () => {
      if (cache.snapshot !== snapshot || server.toeicVocabulary !== cache) return;
      try {
        await refresh();
      } catch {
        console.warn("Không làm mới được bộ từ. Sẽ thử lại ở lần tải tiếp theo.");
      }
    });
  }
  return snapshot.words.slice();
}

async function loadVocabulary(supabase: Awaited<ReturnType<typeof createClient>>) {
  const pageSize = 1000;
  const signal = AbortSignal.timeout(45_000);
  let columns = `${vocabularyColumns},headword_id`;
  const page = (offset: number, limit: number) => supabase
    .from("vocabulary")
    .select(columns, offset === 0 ? { count: "exact" } : undefined)
    .eq("is_published", true)
    .order("id", { ascending: true })
    .range(offset, offset + limit - 1)
    .abortSignal(signal)
    .overrideTypes<VocabularyRow[], { merge: false }>();
  let first = await page(0, pageSize);
  if (first.error && ["42703", "PGRST204"].includes(first.error.code) && first.error.message.includes("headword_id")) {
    columns = vocabularyColumns;
    first = await page(0, pageSize);
  }
  if (first.error) throw new Error("Không tải được bộ từ.");

  const rows = [...first.data];
  if (first.count && rows.length && first.count > rows.length) {
    const limit = rows.length;
    const concurrency = 6;
    for (let offset = limit; offset < first.count; offset += concurrency * limit) {
      const batchSize = Math.min(concurrency, Math.ceil((first.count - offset) / limit));
      const pages = await Promise.all(Array.from({ length: batchSize }, (_, index) => page(offset + index * limit, limit)));
      for (const result of pages) {
        if (result.error) throw new Error("Không tải được bộ từ.");
        rows.push(...result.data);
      }
    }
  } else if (first.count === null && rows.length === pageSize) {
    for (let offset = pageSize; ; offset += pageSize) {
      const result = await page(offset, pageSize);
      if (result.error) throw new Error("Không tải được bộ từ.");
      rows.push(...result.data);
      if (result.data.length < pageSize) break;
    }
  }

  const distinct = new Map(rows.map((row) => [row.id, row]));
  if (first.count !== null && distinct.size !== first.count) throw new Error("Không tải đủ bộ từ.");
  return [...distinct.values()].map(({ topic_record: topic, topic: legacyTopic, ...word }): Vocabulary => {
    if (
      typeof word.topic_id !== "string" || !topic || typeof topic !== "object" || Array.isArray(topic) ||
      !("id" in topic) || topic.id !== word.topic_id ||
      !("name" in topic) || typeof topic.name !== "string" || !topic.name.trim()
    ) {
      throw new Error("Không tải được chủ đề của từ vựng.");
    }
    return Object.freeze({ ...word, topic: topic.name, legacy_topic: legacyTopic });
  });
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
