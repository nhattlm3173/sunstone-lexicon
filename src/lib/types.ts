export type Level = "basic" | "intermediate" | "advanced" | "unrated";

export type Vocabulary = {
  id: string;
  key: string;
  term: string;
  headword_id?: string;
  part_of_speech: string;
  meaning_vi: string;
  example_en: string | null;
  example_vi: string | null;
  ipa: string | null;
  collocation: string | null;
  topic_id: string;
  topic: string;
  legacy_topic?: string;
  level: Level;
  source_title: string | null;
  source_url: string | null;
  source_license: string | null;
};

export type Progress = {
  word_id: string;
  user_id: string;
  repetitions: number;
  interval_days: number;
  due_at: string;
  correct_count: number;
  wrong_count: number;
  last_reviewed_at: string | null;
};

export type ReviewWordReason = "manual" | "incorrect";

export type ReviewWord = {
  word_id: string;
  reason: ReviewWordReason;
  added_at: string;
};

export type StudyAnswer = {
  wordId: string;
  selectedMeaning: string;
  attemptId: string;
};

export const levelLabel: Record<Level, string> = {
  basic: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
  unrated: "Chưa phân mức",
};
