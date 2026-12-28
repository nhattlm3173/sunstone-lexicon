import { HomeView } from "./_home/components/home-view";
import { getHomeStats } from "./_home/lib/get-home-stats";
import { getProgress, getVocabulary } from "@/lib/data";
import { createClient, isConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = isConfigured ? await createClient() : null;
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const [words, progress] = user && supabase
    ? await Promise.all([getVocabulary(supabase), getProgress(supabase, user.id)])
    : [[], []];
  return <HomeView email={user?.email} loggedIn={Boolean(user)} configured={isConfigured} {...getHomeStats(words, progress)} />;
}
