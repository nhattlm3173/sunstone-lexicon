import { LibraryView } from "./components/library-view";
import { getProgress, getTopicSummaries, getVocabulary, requireUser } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const { supabase, user } = await requireUser();
  const [words, progress] = await Promise.all([getVocabulary(supabase), getProgress(supabase, user.id)]);
  const topics = getTopicSummaries(words, progress);

  const searchableWords = words.map(({ id, term, meaning_vi, topic }) => ({ id, term, meaning_vi, topic }));

  return <LibraryView email={user.email} topics={topics} words={searchableWords} />;
}
