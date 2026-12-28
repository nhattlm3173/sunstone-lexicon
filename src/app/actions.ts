"use server";

import { redirect } from "next/navigation";
import { createClient, isConfigured } from "@/lib/supabase/server";
import type { ReviewWordReason } from "@/lib/types";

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

export async function answerAction(wordId: string, selectedMeaning: string, attemptId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(wordId) || !/^[0-9a-f-]{36}$/i.test(attemptId) || !selectedMeaning || selectedMeaning.length > 300) {
    throw new Error("Câu trả lời không hợp lệ.");
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Vui lòng đăng nhập lại.");

  const { data, error } = await supabase.rpc("submit_review", {
    p_word_id: wordId,
    p_selected_meaning: selectedMeaning,
    p_attempt_id: attemptId,
  });
  if (error || !data?.[0]) throw new Error(`Không lưu được lượt học: ${error?.message ?? "Không có kết quả"}`);

  // The destination pages fetch fresh progress on navigation. Keep the current session's word list while showing feedback.
  return { correct: Boolean(data[0].correct), dueAt: String(data[0].due_at) };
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
