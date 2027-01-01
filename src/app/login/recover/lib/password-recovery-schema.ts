import { z } from "zod";
import { loginSchema } from "../../lib/login-schema";

export const recoveryRequestSchema = loginSchema.pick({ email: true });

export const passwordResetSchema = loginSchema.pick({ password: true }).extend({
  confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu."),
}).refine(({ password, confirmPassword }) => password === confirmPassword, {
  path: ["confirmPassword"],
  error: "Hai mật khẩu chưa khớp.",
});

export type RecoveryRequest = z.infer<typeof recoveryRequestSchema>;
export type PasswordReset = z.infer<typeof passwordResetSchema>;
