import { GuestHome } from "../_home/components/guest-home";
import { HomeView } from "../_home/components/home-view";
import { createClient, isConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = isConfigured ? await createClient() : null;
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!user) return <GuestHome configured={isConfigured} />;
  return <HomeView userId={user.id} email={user.email} />;
}
