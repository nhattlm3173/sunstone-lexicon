"use client";

import { Layout } from "@/components/ui/layout";
import { ArrowRight } from "lucide-react";
import { authAction } from "@/app/actions";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useLoginForm } from "../hooks/use-login-form";

export function LoginForm() {
  const { form, isPending, chooseMode, onSubmit } = useLoginForm();
  return (
    <Form form={form} action={authAction} onSubmit={onSubmit} className="auth-form">
      <FieldGroup>
        <FormField control={form.control} name="email" rules={{ required: "Vui lòng nhập email.", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Email chưa đúng định dạng." } }} render={({ field }) => (
          <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} type="email" autoComplete="email" placeholder="ban@email.com" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="password" rules={{ required: "Vui lòng nhập mật khẩu.", minLength: { value: 6, message: "Mật khẩu cần ít nhất 6 ký tự." } }} render={({ field }) => (
          <FormItem><FormLabel>Mật khẩu</FormLabel><FormControl><PasswordInput {...field} autoComplete="current-password" placeholder="Ít nhất 6 ký tự" showLabel="Hiện mật khẩu" hideLabel="Ẩn mật khẩu" /></FormControl><FormMessage /></FormItem>
        )} />
      </FieldGroup>
      <Layout className="auth-form-actions">
        <Button name="mode" value="signin" type="submit" className="auth-submit" size="lg" disabled={isPending} onClick={() => chooseMode("signin")}>Đăng nhập <ArrowRight size={17} aria-hidden="true" /></Button>
        <Button name="mode" value="signup" type="submit" variant="outline" className="auth-submit" size="lg" disabled={isPending} onClick={() => chooseMode("signup")}>Tạo tài khoản</Button>
      </Layout>
    </Form>
  );
}
