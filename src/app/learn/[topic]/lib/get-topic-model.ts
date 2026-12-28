import type { Progress, Vocabulary } from "@/lib/types";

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
  return { topic, topicHref: `/learn/${topic.topic_id}`, topicWords, learned, studiedWords };
}
