'use server';

import { appRoutes, type AnswerMode } from '@/lib/app-config';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuthContext, getViewer } from '@/lib/auth/server';
import { setReviewWordSchema, submitAnswersSchema } from '@/lib/study-schema';
import { saveStudyRound } from '@/lib/study-writes';
import type { ReviewWordReason, StudyAnswer } from '@/lib/types';

export async function signOutAction() {
  const context = await getAuthContext();
  if (context) await context.auth.api.signOut({ headers: await headers() });
  redirect(appRoutes.login);
}

export async function submitAnswersAction(
  answers: StudyAnswer[],
  mode: AnswerMode,
) {
  const round = submitAnswersSchema.safeParse({ answers, mode });
  if (!round.success) throw new Error('Lượt trả lời không hợp lệ.');

  const { context, user } = await getViewer();
  if (!context || !user) throw new Error('Vui lòng đăng nhập lại.');
  return saveStudyRound(
    context.db,
    user.id,
    round.data.answers,
    round.data.mode,
  );
}

export async function setReviewWordAction(
  wordId: string,
  reason: ReviewWordReason,
  enabled: boolean,
) {
  const update = setReviewWordSchema.safeParse({ wordId, reason, enabled });
  if (!update.success)
    throw new Error('Yêu cầu cập nhật từ cần ôn không hợp lệ.');

  const { context, user } = await getViewer();
  if (!context || !user) throw new Error('Vui lòng đăng nhập lại.');
  const data = update.data;
  if (data.enabled) {
    const word = await context.db
      .prepare('SELECT id FROM vocabulary WHERE id = ? AND is_published = 1')
      .bind(data.wordId)
      .first();
    if (!word) throw new Error('Không tìm thấy từ đã xuất bản.');
    await context.db
      .prepare(
        `
      INSERT INTO user_review_words (user_id, word_id, reason)
      VALUES (?, ?, ?) ON CONFLICT (user_id, word_id, reason) DO NOTHING
    `,
      )
      .bind(user.id, data.wordId, data.reason)
      .run();
  } else {
    await context.db
      .prepare(
        'DELETE FROM user_review_words WHERE user_id = ? AND word_id = ? AND reason = ?',
      )
      .bind(user.id, data.wordId, data.reason)
      .run();
  }
  return { enabled: data.enabled };
}
