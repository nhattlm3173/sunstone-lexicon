import { z } from "zod";
import { authEmailSchema, newPasswordSchema } from "@/lib/auth/credentials-schema";

export const recoveryRequestSchema = z.object({ email: authEmailSchema });

export const passwordResetSchema = z.object({
  password: newPasswordSchema,
  confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu."),
}).refine(({ password, confirmPassword }) => password === confirmPassword, {
  path: ["confirmPassword"],
  error: "Hai mật khẩu chưa khớp.",
});

export type RecoveryRequest = z.infer<typeof recoveryRequestSchema>;
export type PasswordReset = z.infer<typeof passwordResetSchema>;
