"use client";

import { useFormContext } from "react-hook-form";
import { PasswordInput } from "@/components/password-input";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { FieldGroup } from "@/components/ui/field";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export function AuthCredentialsFields({ passwordAutoComplete, passwordPlaceholder }: {
  passwordAutoComplete: "current-password" | "new-password";
  passwordPlaceholder?: string;
}) {
  const { control, formState: { errors } } = useFormContext<{ email: string; password: string }>();

  return (
    <>
      {errors.root?.message && <Alert className="auth-alert" variant="destructive"><AlertTitle>{errors.root.message}</AlertTitle></Alert>}
      <FieldGroup>
        <FormField control={control} name="email" render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl><Input {...field} type="email" autoComplete="email" placeholder="ban@email.com" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={control} name="password" render={({ field }) => (
          <FormItem>
            <FormLabel>Mật khẩu</FormLabel>
            <FormControl>
              <PasswordInput {...field} autoComplete={passwordAutoComplete} placeholder={passwordPlaceholder} showLabel="Hiện mật khẩu" hideLabel="Ẩn mật khẩu" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />
      </FieldGroup>
    </>
  );
}
