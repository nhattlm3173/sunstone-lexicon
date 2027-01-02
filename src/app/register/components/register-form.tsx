'use client';

import { AuthCredentialsFields } from '@/components/auth-credentials-fields';
import { PasswordInput } from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Layout } from '@/components/ui/layout';
import { authConfig } from '@/lib/app-config';
import { useRegisterForm } from '../hooks/use-register-form';

export function RegisterForm() {
  const { form, onSubmit } = useRegisterForm();
  const { isSubmitting } = form.formState;

  return (
    <Form
      form={form}
      method="post"
      onSubmit={onSubmit}
      className="auth-form"
      noValidate
    >
      <AuthCredentialsFields
        passwordAutoComplete="new-password"
        passwordPlaceholder={`Ít nhất ${authConfig.minimumPasswordLength} ký tự`}
      >
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nhập lại mật khẩu</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  placeholder="Gõ lại mật khẩu"
                  showLabel="Hiện mật khẩu nhập lại"
                  hideLabel="Ẩn mật khẩu nhập lại"
                  required
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tên (không bắt buộc)</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoComplete="name"
                  placeholder="Ví dụ: Minh Anh"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </AuthCredentialsFields>
      <Layout className="auth-form-actions">
        <Button
          type="submit"
          className="auth-submit"
          size="lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Đang tạo tài khoản…' : 'Đăng ký'}
        </Button>
      </Layout>
    </Form>
  );
}
