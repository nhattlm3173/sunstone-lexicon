import { appRoutes } from '@/lib/app-config';
import { AuthPaper } from '@/components/auth-paper';
import { DataState } from '@/components/data-state';
import { Alert, AlertTitle } from '@/components/ui/alert';
import {
  PasswordResetForm,
  RecoveryRequestForm,
} from './password-recovery-forms';

export function PasswordRecoveryView({
  available,
  token,
  invalidLink,
}: {
  available: boolean;
  token?: string;
  invalidLink: boolean;
}) {
  return (
    <AuthPaper
      title={token ? 'Đặt lại mật khẩu' : 'Quên mật khẩu?'}
      navigationKey={appRoutes.passwordRecovery}
      backHref={appRoutes.login}
      backLabel="Về trang đăng nhập"
    >
      {invalidLink && (
        <Alert className="auth-alert" variant="destructive">
          <AlertTitle>
            Liên kết đã hết hạn hoặc không hợp lệ. Bạn có thể yêu cầu gửi lại.
          </AlertTitle>
        </Alert>
      )}
      {available ? (
        token ? (
          <PasswordResetForm token={token} />
        ) : (
          <RecoveryRequestForm />
        )
      ) : (
        <DataState
          kind="error"
          heading="h2"
          title="Khôi phục mật khẩu chưa được thiết lập"
        />
      )}
    </AuthPaper>
  );
}
