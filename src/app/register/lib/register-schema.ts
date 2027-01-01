import { z } from "zod";
import { authEmailSchema, newPasswordSchema } from "@/lib/auth/credentials-schema";

export const registerSchema = z.object({
  email: authEmailSchema,
  password: newPasswordSchema,
});

export type RegisterCredentials = z.infer<typeof registerSchema>;
