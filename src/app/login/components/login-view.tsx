import { appRoutes } from "@/lib/app-config";
import { Heading, Text } from "@/components/ui/typography";
import { Layout } from "@/components/ui/layout";
import { AppLink as Link } from "@/components/app-link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { BackLink } from "@/components/back-link";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { PageMain } from "@/components/page-main";
import { PaperHero, PaperPanel } from "@/components/paper";
import { PaperStapler } from "@/components/paper-stapler";
import { LoginForm } from "./login-form";

type LoginViewProps = { configured: boolean; error: string | null; checkEmail: boolean };

function LoginNotice({ children, variant }: { children: ReactNode; variant?: "destructive" }) {
  return <Alert className="auth-alert" variant={variant}><AlertTitle>{children}</AlertTitle></Alert>;
}

function LoginCard({ configured, error, checkEmail }: LoginViewProps) {
  return (
    <PaperPanel className="auth-card">
      <Heading as="h1" id="login-title">Đăng nhập</Heading>
      {configured ? <>
        {checkEmail && <LoginNotice>Nếu email cần xác nhận, hãy kiểm tra hộp thư trước khi đăng nhập.</LoginNotice>}
        {error && <LoginNotice variant="destructive">{error}</LoginNotice>}
        <LoginForm />
      </> : <LoginNotice>Tính năng đăng nhập chưa được thiết lập.</LoginNotice>}
      <Link className="auth-demo-link" href={appRoutes.demo}>Xem thử bài học <ArrowRight size={16} aria-hidden="true" /></Link>
    </PaperPanel>
  );
}

export function LoginView(props: LoginViewProps) {
  return (
    <PageMain layout="container" className="auth-desk" navigationKey={appRoutes.login}>
      <BackLink href={appRoutes.home}>Về trang chủ</BackLink>
      <PaperHero labelledBy="login-title" className="auth-desk-panel">
        <Layout className="auth-desk-copy">
          <Text as="p" className="paper-heading">Học tiếp từ đã lưu</Text>
          <Text as="p">Tiến độ và lịch ôn của bạn dùng được trên các thiết bị.</Text>
          <PaperStapler />
        </Layout>
        <LoginCard {...props} />
      </PaperHero>
    </PageMain>
  );
}
