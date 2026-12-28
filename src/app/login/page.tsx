import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Alert, Button, Input } from "antd";
import { authAction } from "@/app/actions";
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

  return (
    <main className="container auth-layout" id="main-content">
      <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Về trang chủ</Link>
      <section className="auth-card" aria-labelledby="login-title">
        <h1 id="login-title">Đăng nhập</h1>
        {isConfigured ? <>
          <p className="auth-intro">Lưu tiến độ và tiếp tục học trên các thiết bị của bạn.</p>
          {params.notice === "check-email" && <Alert className="auth-alert" type="success" showIcon title="Nếu email cần xác nhận, hãy kiểm tra hộp thư trước khi đăng nhập." />}
          {error && <Alert className="auth-alert" type="error" showIcon title={error} />}
          <form action={authAction} className="auth-form">
            <label htmlFor="email">Email</label>
            <Input id="email" type="email" name="email" autoComplete="email" placeholder="ban@email.com" required size="large" />
            <label htmlFor="password">Mật khẩu</label>
            <Input id="password" type="password" name="password" autoComplete="current-password" minLength={6} placeholder="Ít nhất 6 ký tự" required size="large" />
            <Button name="mode" value="signin" type="primary" htmlType="submit" className="auth-submit" size="large" icon={<ArrowRight size={17} aria-hidden="true" />} iconPlacement="end">Đăng nhập</Button>
            <Button name="mode" value="signup" htmlType="submit" className="auth-submit" size="large">Tạo tài khoản</Button>
          </form>
        </> : <Alert className="auth-alert" type="info" showIcon title="Tính năng đăng nhập chưa được thiết lập." />}
        <Link className="auth-demo-link" href="/demo">Xem thử bài học <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
