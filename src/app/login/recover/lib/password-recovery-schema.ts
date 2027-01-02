import { z } from 'zod';
import {
  authEmailSchema,
  newPasswordFieldsSchema,
} from '@/lib/auth/credentials-schema';

export const recoveryRequestSchema = z.object({ email: authEmailSchema });

export const passwordResetSchema = newPasswordFieldsSchema;

export type RecoveryRequest = z.infer<typeof recoveryRequestSchema>;
export type PasswordReset = z.infer<typeof passwordResetSchema>;
