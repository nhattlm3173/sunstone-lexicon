import { GuestHome } from "../_home/components/guest-home";
import { HomeView } from "../_home/components/home-view";
import { getViewer } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { context, user } = await getViewer();
  if (!user) return <GuestHome configured={Boolean(context)} />;
  return <HomeView userId={user.id} email={user.email} />;
}
