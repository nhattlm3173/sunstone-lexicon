import type { Vocabulary } from "@/lib/types";

export function wordProfileHref(word: Pick<Vocabulary, "id" | "headword_id">, mode?: "quiz") {
  const query = new URLSearchParams();
  if (word.headword_id) query.set("sense", word.id);
  if (mode) query.set("mode", mode);
  const path = `/words/${word.headword_id ?? word.id}`;
  return query.size ? `${path}?${query}` : path;
}
