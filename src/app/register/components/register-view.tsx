import { AppLink } from "@/components/app-link";
import { AuthPaper } from "@/components/auth-paper";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { appRoutes } from "@/lib/app-config";
import { RegisterForm } from "./register-form";

export function RegisterView({ canRegister }: { canRegister: boolean }) {
  return (
    <AuthPaper title="Đăng ký" navigationKey={appRoutes.register} backHref={appRoutes.home} backLabel="Về trang chủ">
      {canRegister ? <RegisterForm /> : (
        <Alert className="auth-alert"><AlertTitle>Tính năng đăng ký hiện chưa khả dụng.</AlertTitle></Alert>
      )}
      <AppLink className="auth-demo-link" href={appRoutes.login}>Đã có tài khoản? Đăng nhập</AppLink>
    </AuthPaper>
  );
}
