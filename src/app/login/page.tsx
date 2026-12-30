import { appRoutes, authConfig } from "@/lib/app-config";
import { redirect } from "next/navigation";
import { LoginView } from "./components/login-view";
import { getViewer } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const params = await searchParams;
  const { context, user } = await getViewer();
  if (user) redirect(appRoutes.home);

  return <LoginView configured={Boolean(context)} error={null} checkEmail={params.notice === authConfig.checkEmailNotice} />;
}
