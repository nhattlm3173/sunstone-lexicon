import { notFound } from "next/navigation";
import { getProgress, getReviewWords, getVocabulary, requireUser } from "@/lib/data";
import { WordProfile } from "./components/word-profile";
import { getWordProfileModel } from "./lib/get-word-profile-model";

export const dynamic = "force-dynamic";

export default async function WordPage({ params }: { params: Promise<{ wordId: string }> }) {
  const { wordId } = await params;
  const { supabase, user } = await requireUser();
  const [words, progress, reviewWords] = await Promise.all([
    getVocabulary(supabase),
    getProgress(supabase, user.id),
    getReviewWords(supabase, user.id),
  ]);
  const word = words.find(({ id }) => id === wordId.toLowerCase());
  if (!word) notFound();

  return <WordProfile email={user.email} model={getWordProfileModel(word, progress, reviewWords)} />;
}
