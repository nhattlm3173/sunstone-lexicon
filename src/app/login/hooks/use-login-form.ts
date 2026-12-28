"use client";

import { useCallback, useRef, useTransition } from "react";
import { useForm } from "react-hook-form";
import { authAction } from "@/app/actions";

export type LoginValues = { email: string; password: string };
type AuthMode = "signin" | "signup";

export function useLoginForm() {
  const form = useForm<LoginValues>({ defaultValues: { email: "", password: "" }, mode: "onSubmit" });
  const modeRef = useRef<AuthMode>("signin");
  const [isPending, startTransition] = useTransition();

  const chooseMode = useCallback((mode: AuthMode) => { modeRef.current = mode; }, []);
  const onSubmit = useCallback((values: LoginValues) => {
    const formData = new FormData();
    formData.set("email", values.email);
    formData.set("password", values.password);
    formData.set("mode", modeRef.current);
    startTransition(async () => { await authAction(formData); });
  }, [startTransition]);

  return { form, isPending, chooseMode, onSubmit };
}
