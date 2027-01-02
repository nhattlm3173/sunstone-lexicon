import { z } from 'zod';
import { authConfig } from '@/lib/app-config';

export const authEmailSchema = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập email.')
  .pipe(z.email({ error: 'Email chưa đúng định dạng.' }));

export const passwordSchema = z.string().min(1, 'Vui lòng nhập mật khẩu.');

const minimum = authConfig.minimumPasswordLength;

export const newPasswordFieldsSchema = z
  .object({
    password: z.string().min(minimum, {
      error: ({ input }) =>
        input === ''
          ? 'Vui lòng nhập mật khẩu.'
          : `Mật khẩu cần ít nhất ${minimum} ký tự.`,
    }),
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu.'),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ['confirmPassword'],
    error: 'Hai mật khẩu chưa khớp.',
  });
