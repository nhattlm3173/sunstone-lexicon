"use client";

import { Layout } from "@/components/ui/layout";
import { ArrowRight } from "lucide-react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authConfig } from "@/lib/app-config";
import { useLoginForm } from "../hooks/use-login-form";

export function LoginForm({ canRegister }: { canRegister: boolean }) {
  const { form, isPending, chooseMode, onSubmit } = useLoginForm();
  const minimum = authConfig.minimumPasswordLength;
  return (
    <Form form={form} method="post" onSubmit={onSubmit} className="auth-form" noValidate>
      {form.formState.errors.root?.message && <Alert variant="destructive"><AlertTitle>{form.formState.errors.root.message}</AlertTitle></Alert>}
      <FieldGroup>
        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} type="email" autoComplete="email" placeholder="ban@email.com" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="password" render={({ field }) => (
          <FormItem><FormLabel>Mật khẩu</FormLabel><FormControl><PasswordInput {...field} autoComplete="current-password" placeholder={`Ít nhất ${minimum} ký tự`} showLabel="Hiện mật khẩu" hideLabel="Ẩn mật khẩu" /></FormControl><FormMessage /></FormItem>
        )} />
      </FieldGroup>
      <Layout className="auth-form-actions">
        <Button name="mode" value="signin" type="submit" className="auth-submit" size="lg" disabled={isPending} onClick={() => chooseMode("signin")}>Đăng nhập <ArrowRight size={17} aria-hidden="true" /></Button>
        {canRegister && (
          <Button name="mode" value="signup" type="submit" variant="outline" className="auth-submit" size="lg" disabled={isPending} onClick={() => chooseMode("signup")}>Tạo tài khoản</Button>
        )}
      </Layout>
    </Form>
  );
}
