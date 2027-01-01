import 'server-only';

import type {
  D1Database,
  D1PreparedStatement,
} from '@cloudflare/workers-types';
import { studyConfig, type AnswerMode } from '@/lib/app-config';
import type { StudyAnswer } from '@/lib/types';

export async function saveStudyRound(
  db: D1Database,
  userId: string,
  answers: StudyAnswer[],
  mode: AnswerMode,
) {
  const { results: grades } = await db
    .prepare(
      `
    SELECT v.id, v.meaning_vi = entry.value ->> '$.selectedMeaning' AS correct
    FROM json_each(?) entry
    JOIN vocabulary v ON v.id = entry.value ->> '$.wordId' AND v.is_published = 1
  `,
    )
    .bind(JSON.stringify(answers))
    .all<{ id: string; correct: number }>();
  if (grades.length !== answers.length)
    throw new Error('Không kiểm tra được bộ từ hiện tại. Hãy thử lại.');
  const gradedById = new Map(grades.map(({ id, correct }) => [id, correct]));
  const payload = JSON.stringify(
    answers.map((answer) => ({
      ...answer,
      correct: gradedById.get(answer.wordId),
    })),
  );
  const now = new Date().toISOString();
  const scheduled = mode === 'learn' || mode === 'review';
  const writes: D1PreparedStatement[] = [];

  if (scheduled) {
    // SQLite runs this insert and its progress trigger in the same transaction.
    // A repeated ID skips the insert and therefore the trigger.
    writes.push(
      db
        .prepare(
          `
      INSERT INTO review_attempts (client_attempt_id, user_id, word_id, correct, scheduled_due_at, reviewed_at)
      SELECT entry.value ->> '$.attemptId', ?1, entry.value ->> '$.wordId', entry.value ->> '$.correct',
        strftime('%Y-%m-%dT%H:%M:%fZ', ?3, CASE WHEN entry.value ->> '$.correct' = 1
          THEN printf('+%d days', json_extract(?4, '$[' || min(coalesce(p.repetitions, 0), json_array_length(?4) - 1) || ']'))
          ELSE printf('+%d minutes', ?5) END), ?3
      FROM json_each(?2) entry
      LEFT JOIN user_word_progress p ON p.user_id = ?1 AND p.word_id = entry.value ->> '$.wordId'
      WHERE NOT EXISTS (
        SELECT 1 FROM json_each(?2) retry
        JOIN review_attempts a ON a.user_id = ?1 AND a.client_attempt_id = retry.value ->> '$.attemptId'
        WHERE a.word_id <> retry.value ->> '$.wordId'
      )
      ON CONFLICT (user_id, client_attempt_id) DO NOTHING
    `,
        )
        .bind(
          userId,
          payload,
          now,
          JSON.stringify(studyConfig.reviewIntervalsDays),
          studyConfig.incorrectReviewDelayMinutes,
        ),
    );
  } else {
    writes.push(
      db
        .prepare(
          `
      INSERT INTO user_review_words (user_id, word_id, reason, added_at)
      SELECT ?, entry.value ->> '$.wordId', 'incorrect', ?
      FROM json_each(?) entry WHERE entry.value ->> '$.correct' = 0
      ON CONFLICT (user_id, word_id, reason) DO NOTHING
    `,
        )
        .bind(userId, now, payload),
    );
    if (mode === 'queue') {
      writes.push(
        db
          .prepare(
            `
        DELETE FROM user_review_words WHERE user_id = ? AND reason = 'incorrect'
        AND word_id IN (SELECT value ->> '$.wordId' FROM json_each(?) WHERE value ->> '$.correct' = 1)
      `,
          )
          .bind(userId, payload),
      );
    }
  }

  // Count a confused pair only when the chosen meaning identifies one published word.
  writes.push(
    db
      .prepare(
        `
    INSERT INTO vocabulary_confusion_attempts (user_id, attempt_id, prompt_word_id, chosen_word_id, confused_at)
    SELECT ?1, entry.value ->> '$.attemptId', entry.value ->> '$.wordId', min(chosen.id), ?4
    FROM json_each(?2) entry
    JOIN vocabulary chosen ON chosen.is_published = 1 AND chosen.meaning_vi = entry.value ->> '$.selectedMeaning'
    LEFT JOIN review_attempts a ON a.user_id = ?1 AND a.client_attempt_id = entry.value ->> '$.attemptId'
      AND a.word_id = entry.value ->> '$.wordId'
    WHERE CASE WHEN ?3 THEN a.correct ELSE entry.value ->> '$.correct' END = 0
      AND entry.value ->> '$.selectedMeaning' <> ?5
    GROUP BY entry.key
    HAVING count(*) = 1 AND min(chosen.id) <> entry.value ->> '$.wordId'
    ON CONFLICT (user_id, attempt_id) DO NOTHING
  `,
      )
      .bind(
        userId,
        payload,
        scheduled ? 1 : 0,
        now,
        studyConfig.incorrectChoice,
      ),
  );

  if (!scheduled) {
    await db.batch(writes);
    return {
      correctCount: grades.filter(({ correct }) => correct === 1).length,
    };
  }

  writes.push(
    db
      .prepare(
        `
    SELECT count(*) AS saved, coalesce(sum(a.correct), 0) AS correct
    FROM json_each(?) entry
    JOIN review_attempts a ON a.client_attempt_id = entry.value ->> '$.attemptId'
      AND a.word_id = entry.value ->> '$.wordId' AND a.user_id = ?
  `,
      )
      .bind(payload, userId),
  );
  const results = await db.batch<{ saved: number; correct: number }>(writes);
  const [result] = results[results.length - 1].results;
  if (result?.saved !== answers.length)
    throw new Error('Chưa lưu được lượt học. Hãy thử lại.');
  return { correctCount: result.correct };
}
