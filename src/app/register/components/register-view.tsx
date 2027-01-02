import { AppLink } from '@/components/app-link';
import { AuthPaper } from '@/components/auth-paper';
import { DataState } from '@/components/data-state';
import { appRoutes } from '@/lib/app-config';
import { RegisterForm } from './register-form';

export function RegisterView({ canRegister }: { canRegister: boolean }) {
  return (
    <AuthPaper
      title="Đăng ký"
      navigationKey={appRoutes.register}
      backHref={appRoutes.home}
      backLabel="Về trang chủ"
    >
      {canRegister ? (
        <RegisterForm />
      ) : (
        <DataState
          kind="error"
          heading="h2"
          title="Tính năng đăng ký hiện chưa khả dụng"
        />
      )}
      <AppLink className="auth-demo-link" href={appRoutes.login}>
        Đã có tài khoản? Đăng nhập
      </AppLink>
    </AuthPaper>
  );
}
