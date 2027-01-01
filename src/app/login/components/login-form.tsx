'use client';

import { ArrowRight } from 'lucide-react';
import { AuthCredentialsFields } from '@/components/auth-credentials-fields';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Layout } from '@/components/ui/layout';
import { useLoginForm } from '../hooks/use-login-form';

export function LoginForm() {
  const { form, onSubmit } = useLoginForm();
  const { isSubmitting } = form.formState;

  return (
    <Form
      form={form}
      method="post"
      onSubmit={onSubmit}
      className="auth-form"
      noValidate
    >
      <AuthCredentialsFields passwordAutoComplete="current-password" />
      <Layout className="auth-form-actions">
        <Button
          type="submit"
          className="auth-submit"
          size="lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}{' '}
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
      </Layout>
    </Form>
  );
}
