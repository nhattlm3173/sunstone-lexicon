"use server";

import { redirect } from "next/navigation";
import { createClient, isConfigured } from "@/lib/supabase/server";
import type { ReviewWordReason, StudyAnswer } from "@/lib/types";
import { recordVocabularyConfusions } from "@/lib/vocabulary-confusions";

const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function authAction(formData: FormData) {
  if (!isConfigured) redirect("/login?error=not-configured");
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const mode = formData.get("mode") === "signup" ? "signup" : "signin";
  if (!email || !password) redirect("/login?error=missing-fields");

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const { data, error } = mode === "signup"
    ? await supabase.auth.signUp({ email, password, options: origin ? { emailRedirectTo: `${origin}/auth/callback` } : undefined })
    : await supabase.auth.signInWithPassword({ email, password });

  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  if (mode === "signup" && !data.session) redirect("/login?notice=check-email");
  redirect("/");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function submitAnswersAction(answers: StudyAnswer[], mode: "learn" | "review" | "practice" | "queue") {
  if (!Array.isArray(answers) || answers.length < 1 || answers.length > 500 ||
    !["learn", "review", "practice", "queue"].includes(mode) ||
    answers.some((answer) => !answer || typeof answer.wordId !== "string" || !uuidPattern.test(answer.wordId) ||
      typeof answer.attemptId !== "string" || !uuidPattern.test(answer.attemptId) ||
      typeof answer.selectedMeaning !== "string" || !answer.selectedMeaning || answer.selectedMeaning.length > 300) ||
    new Set(answers.map((answer) => answer.wordId)).size !== answers.length ||
    new Set(answers.map((answer) => answer.attemptId)).size !== answers.length) {
    throw new Error("Lượt trả lời không hợp lệ.");
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Vui lòng đăng nhập lại.");

  if (mode === "learn" || mode === "review") {
    // Each word uses the existing idempotent database function. The browser sends one action;
    // independent words can be persisted concurrently inside that action.
    const results = await Promise.allSettled(answers.map(async (answer) => {
      const { data, error } = await supabase.rpc("submit_review", {
        p_word_id: answer.wordId,
        p_selected_meaning: answer.selectedMeaning,
        p_attempt_id: answer.attemptId,
      });
      if (error || !data?.[0]) throw new Error("Chưa lưu được lượt học. Hãy thử lại.");
      return Boolean(data[0].correct);
    }));
    if (results.some((result) => result.status === "rejected")) throw new Error("Chưa lưu được lượt học. Hãy thử lại.");
    const incorrect = answers.filter((_, index) => {
      const result = results[index];
      return result.status === "fulfilled" && !result.value;
    });
    await recordVocabularyConfusions(supabase, incorrect);
    return { correctCount: answers.length - incorrect.length };
  }

  // Extra practice must leave the spaced-repetition schedule untouched.
  const ids = answers.map((answer) => answer.wordId);
  const { data: words, error: wordsError } = await supabase.from("vocabulary").select("id,meaning_vi").in("id", ids);
  if (wordsError || words?.length !== ids.length) throw new Error("Không kiểm tra được bộ từ hiện tại. Hãy thử lại.");
  const meanings = new Map(words.map((word) => [word.id, word.meaning_vi]));
  const correct = answers.filter((answer) => answer.selectedMeaning === meanings.get(answer.wordId));
  const incorrect = answers.filter((answer) => answer.selectedMeaning !== meanings.get(answer.wordId));
  const updates = [];
  if (incorrect.length) updates.push(supabase.from("user_review_words").upsert(
    incorrect.map((answer) => ({ user_id: user.id, word_id: answer.wordId, reason: "incorrect" })),
    { onConflict: "user_id,word_id,reason", ignoreDuplicates: true },
  ));
  if (mode === "queue" && correct.length) updates.push(supabase.from("user_review_words")
    .delete().eq("user_id", user.id).eq("reason", "incorrect").in("word_id", correct.map((answer) => answer.wordId)));
  const updateResults = await Promise.all(updates);
  if (updateResults.some((result) => result.error)) throw new Error("Chưa cập nhật được từ cần ôn. Hãy thử lại.");
  await recordVocabularyConfusions(supabase, incorrect);
  return { correctCount: correct.length };
}

export async function setReviewWordAction(wordId: string, reason: ReviewWordReason, enabled: boolean) {
  if (
    typeof wordId !== "string" || !uuidPattern.test(wordId) ||
    (reason !== "manual" && reason !== "incorrect") || typeof enabled !== "boolean"
  ) {
    throw new Error("Yêu cầu cập nhật từ cần ôn không hợp lệ.");
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Vui lòng đăng nhập lại.");

  const reviewWords = supabase.from("user_review_words");
  const { error } = enabled
    ? await reviewWords.upsert(
      { user_id: user.id, word_id: wordId, reason },
      { onConflict: "user_id,word_id,reason", ignoreDuplicates: true },
    )
    : await reviewWords.delete().eq("user_id", user.id).eq("word_id", wordId).eq("reason", reason);

  if (error) throw new Error("Chưa cập nhật được từ cần ôn. Vui lòng thử lại.");
  return { enabled };
}
