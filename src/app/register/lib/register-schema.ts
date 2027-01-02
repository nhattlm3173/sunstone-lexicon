import { z } from 'zod';
import {
  authEmailSchema,
  newPasswordFieldsSchema,
} from '@/lib/auth/credentials-schema';

export const registerSchema = newPasswordFieldsSchema.safeExtend({
  email: authEmailSchema,
  name: z.string().trim().optional(),
});

export type RegisterCredentials = z.infer<typeof registerSchema>;
