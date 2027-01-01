'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { appRoutes, authConfig } from '@/lib/app-config';
import { authClient } from '@/lib/auth/client';
import {
  passwordResetSchema,
  recoveryRequestSchema,
  type PasswordReset,
  type RecoveryRequest,
} from '../lib/password-recovery-schema';

export function useRecoveryRequest() {
  const [sent, setSent] = useState(false);
  const form = useForm<RecoveryRequest>({
    defaultValues: { email: '' },
    resolver: zodResolver(recoveryRequestSchema),
  });

  async function onSubmit({ email }: RecoveryRequest) {
    try {
      const redirectTo = new URL(
        appRoutes.passwordRecovery,
        window.location.origin,
      ).href;
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo,
      });
      if (!error) {
        setSent(true);
        return;
      }
    } catch {
      // Display the same retry message for transport errors.
    }
    form.setError('root', {
      message: 'Chưa gửi được yêu cầu. Hãy thử lại sau.',
    });
  }

  return { form, sent, onSubmit };
}

export function usePasswordReset(token: string) {
  const router = useRouter();
  const form = useForm<PasswordReset>({
    defaultValues: { password: '', confirmPassword: '' },
    resolver: zodResolver(passwordResetSchema),
  });

  async function onSubmit({ password }: PasswordReset) {
    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (error) {
        form.setError('root', {
          message: 'Chưa đặt lại được mật khẩu. Hãy yêu cầu một liên kết mới.',
        });
        return;
      }
      router.replace(
        `${appRoutes.login}?notice=${authConfig.passwordResetNotice}`,
      );
      router.refresh();
    } catch {
      form.setError('root', { message: 'Kết nối bị gián đoạn. Hãy thử lại.' });
    }
  }

  return { form, onSubmit };
}
