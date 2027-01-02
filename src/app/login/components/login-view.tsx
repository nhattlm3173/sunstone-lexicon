import { appRoutes } from '@/lib/app-config';
import { AppLink as Link } from '@/components/app-link';
import { AuthPaper } from '@/components/auth-paper';
import { DataState } from '@/components/data-state';
import type { ReactNode } from 'react';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Layout } from '@/components/ui/layout';
import { LoginForm } from './login-form';

type LoginViewProps = {
  configured: boolean;
  canRegister: boolean;
  canRecoverPassword: boolean;
  error: string | null;
  notice: string | null;
};

function LoginNotice({
  children,
  variant,
}: {
  children: ReactNode;
  variant?: 'destructive';
}) {
  return (
    <Alert className="auth-alert" variant={variant}>
      <AlertTitle>{children}</AlertTitle>
    </Alert>
  );
}

export function LoginView({
  configured,
  canRegister,
  canRecoverPassword,
  error,
  notice,
}: LoginViewProps) {
  return (
    <AuthPaper
      title="Đăng nhập"
      navigationKey={appRoutes.login}
      backHref={appRoutes.home}
      backLabel="Về trang chủ"
    >
      {configured ? (
        <>
          {notice && <LoginNotice>{notice}</LoginNotice>}
          {error && <LoginNotice variant="destructive">{error}</LoginNotice>}
          <LoginForm />
        </>
      ) : (
        <DataState
          kind="error"
          heading="h2"
          title="Tính năng đăng nhập chưa được thiết lập"
        />
      )}
      <Layout className="flex flex-wrap gap-x-4">
        {canRegister && (
          <Link className="auth-demo-link" href={appRoutes.register}>
            Tạo tài khoản
          </Link>
        )}
        {canRecoverPassword && (
          <Link className="auth-demo-link" href={appRoutes.passwordRecovery}>
            Quên mật khẩu?
          </Link>
        )}
      </Layout>
    </AuthPaper>
  );
}
