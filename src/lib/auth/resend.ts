import 'server-only';

import { z } from 'zod';
import { authConfig, siteConfig } from '@/lib/app-config';
import { renderAuthEmail, type AuthEmailKind } from './email-template';

const senderSchema = z.email();
const resendEndpoint = 'https://api.resend.com/emails';

export function createAuthMailer(
  key: string | undefined,
  from: string | undefined,
  authOrigin: string,
) {
  const sender = senderSchema.safeParse(from);
  if (!key?.trim() || !sender.success) return undefined;
  const origin = new URL(authOrigin).origin;

  return async (kind: AuthEmailKind, to: string, actionUrl: string) => {
    const link = new URL(actionUrl);
    if (link.origin !== origin)
      throw new Error(
        'The auth email link does not match the application origin.',
      );

    const message = renderAuthEmail(kind, link.href);
    const response = await fetch(resendEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${siteConfig.name} <${sender.data}>`,
        to: [to],
        ...message,
      }),
      signal: AbortSignal.timeout(authConfig.emailRequestTimeoutMs),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(
        `Resend rejected the auth email with HTTP ${response.status}.`,
      );
    }
    await response.body?.cancel();
  };
}
