import "server-only";

import type { D1Database } from "@cloudflare/workers-types";
import { studyConfig } from "@/lib/app-config";

export type VocabularyConfusion = {
  first_word_id: string;
  second_word_id: string;
  times_chosen: number;
  last_confused_at: string;
};

export async function getVocabularyConfusions(db: D1Database, userId: string) {
  try {
    const { results } = await db.prepare(`
      SELECT min(a.prompt_word_id, a.chosen_word_id) AS first_word_id,
             max(a.prompt_word_id, a.chosen_word_id) AS second_word_id,
             count(*) AS times_chosen, max(a.confused_at) AS last_confused_at
      FROM vocabulary_confusion_attempts a
      JOIN vocabulary prompt ON prompt.id = a.prompt_word_id AND prompt.is_published = 1
      JOIN vocabulary chosen ON chosen.id = a.chosen_word_id AND chosen.is_published = 1
      WHERE a.user_id = ?
      GROUP BY first_word_id, second_word_id
      HAVING count(*) >= ?
      ORDER BY times_chosen DESC, last_confused_at DESC, first_word_id, second_word_id
      LIMIT ?
    `).bind(userId, studyConfig.minConfusionCount, studyConfig.confusionQueryLimit).all<VocabularyConfusion>();
    return { pairs: results, available: true };
  } catch (error) {
    console.error("Không tải được các cặp từ dễ nhầm.", error);
    return { pairs: [], available: false };
  }
}
