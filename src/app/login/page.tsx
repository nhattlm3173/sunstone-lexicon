import { appRoutes, authConfig } from '@/lib/app-config';
import { redirect } from 'next/navigation';
import { LoginView } from './components/login-view';
import { getViewer } from '@/lib/auth/server';
import { privateMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = privateMetadata('Đăng nhập');

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const { context, user } = await getViewer();
  if (user) redirect(appRoutes.home);

  const notices: Record<string, string> = {
    [authConfig.checkEmailNotice]:
      'Kiểm tra hộp thư để xác minh email trước khi đăng nhập.',
    [authConfig.emailVerifiedNotice]:
      'Email đã được xác minh. Bạn có thể đăng nhập.',
    [authConfig.passwordResetNotice]:
      'Đã cập nhật mật khẩu. Hãy đăng nhập bằng mật khẩu mới.',
  };
  const error = params.error
    ? 'Liên kết xác minh không hợp lệ hoặc đã hết hạn.'
    : null;

  return (
    <LoginView
      configured={Boolean(context)}
      canRegister={context?.canRegister ?? false}
      canRecoverPassword={context?.canRecoverPassword ?? false}
      error={error}
      notice={
        !error && params.notice && Object.hasOwn(notices, params.notice)
          ? notices[params.notice]
          : null
      }
    />
  );
}
