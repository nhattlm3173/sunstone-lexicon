'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { appRoutes } from '@/lib/app-config';
import { authClient } from '@/lib/auth/client';
import { getAuthRequestError } from '@/lib/auth/request-error';
import { loginSchema, type LoginCredentials } from '../lib/login-schema';

export function useLoginForm() {
  const form = useForm<LoginCredentials>({
    defaultValues: { email: '', password: '' },
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(credentials: LoginCredentials) {
    try {
      const { data, error } = await authClient.signIn.email(credentials);
      if (data) {
        window.location.assign(appRoutes.home);
        return;
      }

      const messages: Record<string, string> = {
        EMAIL_NOT_VERIFIED:
          'Email chưa được xác minh. Hãy kiểm tra hộp thư để tiếp tục.',
        INVALID_EMAIL_OR_PASSWORD: 'Email hoặc mật khẩu không đúng.',
      };
      const code = error?.code;
      form.setError('root', {
        message:
          getAuthRequestError(error?.status) ??
          (code && Object.hasOwn(messages, code)
            ? messages[code]
            : 'Không thể đăng nhập. Vui lòng thử lại.'),
      });
    } catch {
      form.setError('root', { message: 'Kết nối bị gián đoạn. Hãy thử lại.' });
    }
  }

  return { form, onSubmit };
}
