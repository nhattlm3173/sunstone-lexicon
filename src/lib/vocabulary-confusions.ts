import "server-only";

import type { createClient } from "@/lib/supabase/server";
import type { StudyAnswer } from "@/lib/types";

type Supabase = Awaited<ReturnType<typeof createClient>>;
const missingRpcCode = "PGRST202";

export type VocabularyConfusion = {
  first_word_id: string;
  second_word_id: string;
  times_chosen: number;
  last_confused_at: string;
};

export async function recordVocabularyConfusions(supabase: Supabase, answers: StudyAnswer[]) {
  if (!answers.length) return;

  const { error } = await supabase.rpc("record_vocabulary_confusions", { p_answers: answers });
  if (error && error.code !== missingRpcCode) {
    throw new Error("Chưa lưu được các cặp từ dễ nhầm. Hãy thử lại.");
  }
}

export async function getVocabularyConfusions(
  supabase: Supabase,
): Promise<{ pairs: VocabularyConfusion[]; available: boolean }> {
  const { data, error } = await supabase.rpc("list_vocabulary_confusions");
  if (error) {
    if (error.code !== missingRpcCode) console.error("Không tải được các cặp từ dễ nhầm.", error.code);
    return { pairs: [], available: false };
  }

  return { pairs: (data ?? []) as VocabularyConfusion[], available: true };
}
