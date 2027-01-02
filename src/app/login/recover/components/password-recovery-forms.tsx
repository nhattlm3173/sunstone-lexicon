'use client';

import { PasswordInput } from '@/components/password-input';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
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
import {
  usePasswordReset,
  useRecoveryRequest,
} from '../hooks/use-password-recovery';

function FormError({ message }: { message?: string }) {
  return (
    message && (
      <Alert className="auth-alert" variant="destructive">
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    )
  );
}

export function RecoveryRequestForm() {
  const { form, sent, onSubmit } = useRecoveryRequest();
  if (sent)
    return (
      <Alert className="auth-alert">
        <AlertTitle>
          Nếu email này có tài khoản, bạn sẽ nhận được liên kết đặt lại mật
          khẩu.
        </AlertTitle>
      </Alert>
    );

  return (
    <Form
      form={form}
      method="post"
      onSubmit={onSubmit}
      className="auth-form"
      noValidate
    >
      <FormError message={form.formState.errors.root?.message} />
      <FieldGroup>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email tài khoản</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                  autoComplete="email"
                  placeholder="ban@email.com"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </FieldGroup>
      <Layout className="auth-form-actions">
        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          Gửi liên kết đặt lại
        </Button>
      </Layout>
    </Form>
  );
}

export function PasswordResetForm({ token }: { token: string }) {
  const { form, onSubmit } = usePasswordReset(token);
  return (
    <Form
      form={form}
      method="post"
      onSubmit={onSubmit}
      className="auth-form"
      noValidate
    >
      <FormError message={form.formState.errors.root?.message} />
      <FieldGroup>
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mật khẩu mới</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  showLabel="Hiện mật khẩu"
                  hideLabel="Ẩn mật khẩu"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
                  showLabel="Hiện mật khẩu"
                  hideLabel="Ẩn mật khẩu"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </FieldGroup>
      <Layout className="auth-form-actions">
        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          Lưu mật khẩu mới
        </Button>
      </Layout>
    </Form>
  );
}
