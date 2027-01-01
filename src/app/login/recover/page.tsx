import type { Metadata } from "next";
import { getAuthContext } from "@/lib/auth/server";
import { PasswordRecoveryView } from "./components/password-recovery-view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Khôi phục mật khẩu", referrer: "no-referrer" };

export default async function PasswordRecoveryPage({ searchParams }: {
  searchParams: Promise<{ token?: string | string[]; error?: string | string[] }>;
}) {
  const [query, context] = await Promise.all([searchParams, getAuthContext()]);
  return <PasswordRecoveryView
    available={context?.canRecoverPassword ?? false}
    token={typeof query.token === "string" && !query.error ? query.token : undefined}
    invalidLink={Boolean(query.error)}
  />;
}
