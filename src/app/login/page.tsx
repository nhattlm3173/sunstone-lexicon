import { redirect } from "next/navigation";
import { LoginView } from "./components/login-view";
import { createClient, isConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const params = await searchParams;
  if (isConfigured) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect("/");
  }

  const error = params.error === "not-configured" ? "Cần cấu hình Supabase trước khi đăng nhập."
    : params.error === "missing-fields" ? "Vui lòng nhập email và mật khẩu."
      : params.error === "confirmation-failed" ? "Liên kết xác nhận không hợp lệ hoặc đã hết hạn."
        : params.error ? "Không thể đăng nhập. Hãy kiểm tra email và mật khẩu hoặc thử lại." : null;

  return <LoginView configured={isConfigured} error={error} checkEmail={params.notice === "check-email"} />;
}
