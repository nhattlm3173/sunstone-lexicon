"use client";

import { AuthCredentialsFields } from "@/components/auth-credentials-fields";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Layout } from "@/components/ui/layout";
import { authConfig } from "@/lib/app-config";
import { useRegisterForm } from "../hooks/use-register-form";

export function RegisterForm() {
  const { form, onSubmit } = useRegisterForm();
  const { isSubmitting } = form.formState;

  return (
    <Form form={form} method="post" onSubmit={onSubmit} className="auth-form" noValidate>
      <AuthCredentialsFields passwordAutoComplete="new-password" passwordPlaceholder={`Ít nhất ${authConfig.minimumPasswordLength} ký tự`} />
      <Layout className="auth-form-actions">
        <Button type="submit" className="auth-submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Đang tạo tài khoản…" : "Đăng ký"}
        </Button>
      </Layout>
    </Form>
  );
}
