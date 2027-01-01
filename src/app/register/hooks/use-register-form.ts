"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { appRoutes, authConfig } from "@/lib/app-config";
import { authClient } from "@/lib/auth/client";
import { getAuthRequestError } from "@/lib/auth/request-error";
import { registerSchema, type RegisterCredentials } from "../lib/register-schema";

export function useRegisterForm() {
  const form = useForm<RegisterCredentials>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit({ email, password }: RegisterCredentials) {
    try {
      const { data, error } = await authClient.signUp.email({ email, password, name: email.split("@")[0] });
      if (data) {
        window.location.assign(data.token ? appRoutes.home : `${appRoutes.login}?notice=${authConfig.checkEmailNotice}`);
        return;
      }

      form.setError("root", {
        message: getAuthRequestError(error?.status) ?? "Không thể tạo tài khoản. Vui lòng thử lại.",
      });
    } catch {
      form.setError("root", { message: "Kết nối bị gián đoạn. Hãy thử lại." });
    }
  }

  return { form, onSubmit };
}
