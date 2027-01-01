"use client";

import { appRoutes, authConfig } from "@/lib/app-config";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useRef, useTransition } from "react";
import { useForm } from "react-hook-form";
import { authClient } from "@/lib/auth/client";
import { loginSchema, type LoginFormInput, type LoginFormOutput } from "../lib/login-schema";

type AuthMode = "signin" | "signup";

export function useLoginForm() {
  const form = useForm<LoginFormInput, unknown, LoginFormOutput>({
    defaultValues: { email: "", password: "" },
    mode: "onSubmit",
    resolver: zodResolver(loginSchema),
  });
  const modeRef = useRef<AuthMode>("signin");
  const [isPending, startTransition] = useTransition();

  const chooseMode = useCallback((mode: AuthMode) => { modeRef.current = mode; }, []);
  const onSubmit = useCallback(({ email, password }: LoginFormOutput) => {
    const mode = modeRef.current;
    startTransition(async () => {
      try {
        const { data, error } = mode === "signup"
          ? await authClient.signUp.email({ email, password, name: email.split("@")[0] })
          : await authClient.signIn.email({ email, password });
        if (error || !data) {
          form.setError("root", {
            message: error?.code === "EMAIL_NOT_VERIFIED"
              ? "Email chưa được xác minh. Hãy kiểm tra hộp thư để tiếp tục."
              : "Không thể đăng nhập. Hãy kiểm tra email và mật khẩu hoặc thử lại.",
          });
          return;
        }
        window.location.assign(data.token ? appRoutes.home : `${appRoutes.login}?notice=${authConfig.checkEmailNotice}`);
      } catch {
        form.setError("root", { message: "Kết nối bị gián đoạn. Hãy thử lại." });
      }
    });
  }, [form, startTransition]);

  return { form, isPending, chooseMode, onSubmit };
}
