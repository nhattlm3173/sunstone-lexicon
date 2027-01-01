import { z } from "zod";
import { authEmailSchema, passwordSchema } from "@/lib/auth/credentials-schema";

export const loginSchema = z.object({
  email: authEmailSchema,
  password: passwordSchema,
});

export type LoginCredentials = z.infer<typeof loginSchema>;
