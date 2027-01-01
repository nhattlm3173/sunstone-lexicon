'use client';

import type { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';
import { PasswordInput } from '@/components/password-input';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { FieldGroup } from '@/components/ui/field';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

export function AuthCredentialsFields({
  children,
  passwordAutoComplete,
  passwordPlaceholder,
}: {
  children?: ReactNode;
  passwordAutoComplete: 'current-password' | 'new-password';
  passwordPlaceholder?: string;
}) {
  const {
    control,
    formState: { errors },
  } = useFormContext<{ email: string; password: string }>();

  return (
    <>
      {errors.root?.message && (
        <Alert className="auth-alert" variant="destructive">
          <AlertTitle>{errors.root.message}</AlertTitle>
        </Alert>
      )}
      <FieldGroup>
        <FormField
          control={control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                  autoComplete="username"
                  placeholder="ban@email.com"
                  required
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mật khẩu</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete={passwordAutoComplete}
                  placeholder={passwordPlaceholder}
                  showLabel="Hiện mật khẩu"
                  hideLabel="Ẩn mật khẩu"
                  required
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {children}
      </FieldGroup>
    </>
  );
}
