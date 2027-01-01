import { z } from "zod";
import { authConfig } from "@/lib/app-config";

const minimum = authConfig.minimumPasswordLength;

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Vui lòng nhập email.")
    .pipe(z.email({ error: "Email chưa đúng định dạng." })),
  password: z.string().min(minimum, {
    error: ({ input }) => input === "" ? "Vui lòng nhập mật khẩu." : `Mật khẩu cần ít nhất ${minimum} ký tự.`,
  }),
});

export type LoginFormInput = z.input<typeof loginSchema>;
export type LoginFormOutput = z.output<typeof loginSchema>;
