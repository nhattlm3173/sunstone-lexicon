import { locales } from "@/lib/app-config";
import type { Progress, Vocabulary } from "@/lib/types";
import { dayDuration, vietnamDateKey } from "@/lib/vietnam-date";
import { topicHref } from "@/lib/vocabulary-path";

function decodeTopicParam(value: string) {
  try { return decodeURIComponent(value); } catch { return value; }
}

export function getTopicModel(words: Vocabulary[], progress: Progress[], topicParam: string) {
  // Resolve old name-based links before redirecting them to the stable topic ID.
  const decodedTopicParam = decodeTopicParam(topicParam);
  const topic = words.find((word) => word.topic_id === topicParam.toLowerCase())
    ?? words.find((word) => word.topic === topicParam)
    ?? words.find((word) => word.topic === decodedTopicParam)
    ?? words.find((word) => word.legacy_topic === topicParam || word.legacy_topic === decodedTopicParam);
  if (!topic) return null;
  const topicWords = words.filter((word) => word.topic_id === topic.topic_id);
  const learned = new Set(progress.map((item) => item.word_id));
  const studiedWords = topicWords.filter((word) => learned.has(word.id));
  return { topic, topicHref: topicHref(topic.topic_id), topicWords, learned, studiedWords };
}

function getWordStatus(progress: Progress | undefined, now: Date, today: number) {
  if (!progress) return { tone: "new", label: "Từ mới" } as const;
  const due = new Date(progress.due_at);
  if (!Number.isFinite(due.getTime())) return { tone: "studied", label: "Đã học" } as const;
  if (due <= now) return { tone: "due", label: "Đến hạn ôn" } as const;

  const days = (Date.parse(vietnamDateKey(due)) - today) / dayDuration;
  return { tone: "studied", label: days > 0 ? `Ôn sau ${days} ngày` : "Ôn hôm nay" } as const;
}

export function getTopicWordList(words: Vocabulary[], progress: Progress[], now = new Date()) {
  const progressById = new Map(progress.map((row) => [row.word_id, row]));
  const today = Date.parse(vietnamDateKey(now));
  return words.map(({ id, headword_id, term, part_of_speech, meaning_vi }) => ({
    id, headword_id, term, part_of_speech, meaning_vi, studied: progressById.has(id), status: getWordStatus(progressById.get(id), now, today),
  }))
    .sort((a, b) => a.term.localeCompare(b.term, locales.english));
}
