import { z } from 'zod';
import { answerModes, studyConfig, uuidPattern } from '@/lib/app-config';

const idSchema = z.string().regex(uuidPattern);

const studyAnswerSchema = z.object({
  wordId: idSchema,
  selectedMeaning: z.string().min(1).max(studyConfig.maxMeaningLength),
  attemptId: idSchema,
});

const reviewWordReasonSchema = z.enum(['manual', 'incorrect']);

export type StudyAnswer = z.infer<typeof studyAnswerSchema>;
export type ReviewWordReason = z.infer<typeof reviewWordReasonSchema>;

export const submitAnswersSchema = z.object({
  answers: z
    .array(studyAnswerSchema)
    .min(1)
    .max(studyConfig.maxAnswersPerRound)
    .refine(
      (answers) =>
        new Set(answers.map(({ wordId }) => wordId)).size === answers.length,
      {
        error: 'Một từ chỉ xuất hiện một lần trong lượt học.',
      },
    )
    .refine(
      (answers) =>
        new Set(answers.map(({ attemptId }) => attemptId)).size ===
        answers.length,
      {
        error: 'Mã lượt trả lời không được trùng.',
      },
    ),
  mode: z.enum(answerModes),
});

export const setReviewWordSchema = z.object({
  wordId: idSchema,
  reason: reviewWordReasonSchema,
  enabled: z.boolean(),
});
