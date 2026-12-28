import { AppLink as Link } from "@/components/app-link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { PageReady } from "@/components/page-ready";
import { LoginForm } from "./login-form";

export function LoginView({ configured, error, checkEmail }: { configured: boolean; error: string | null; checkEmail: boolean }) {
  return (
    <main className="container auth-layout" id="main-content">
      <PageReady navigationKey="/login" />
      <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Về trang chủ</Link>
      <section className="auth-card" aria-labelledby="login-title">
        <h1 id="login-title">Đăng nhập</h1>
        {configured ? <>
          <p className="auth-intro">Lưu tiến độ và tiếp tục học trên các thiết bị của bạn.</p>
          {checkEmail && <Alert className="auth-alert"><AlertTitle>Nếu email cần xác nhận, hãy kiểm tra hộp thư trước khi đăng nhập.</AlertTitle></Alert>}
          {error && <Alert className="auth-alert" variant="destructive"><AlertTitle>{error}</AlertTitle></Alert>}
          <LoginForm />
        </> : <Alert className="auth-alert"><AlertTitle>Tính năng đăng nhập chưa được thiết lập.</AlertTitle></Alert>}
        <Link className="auth-demo-link" href="/demo">Xem thử bài học <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
