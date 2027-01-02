import 'server-only';

import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { headers } from 'next/headers';
import { cache } from 'react';
import { appRoutes, authConfig, siteConfig } from '@/lib/app-config';
import { getServerEnv } from '@/lib/server-env';
import { createAuthMailer } from './resend';

export async function getAuthContext() {
  const {
    db,
    authSecret,
    authOrigin,
    preview,
    emailFrom,
    resendApiKey,
    waitUntil,
  } = await getServerEnv();
  if (!db || !authOrigin || !authSecret) return null;

  const sendEmail = createAuthMailer(resendApiKey, emailFrom, authOrigin);
  const canRegister = preview || Boolean(sendEmail);

  return {
    db,
    canRegister,
    canRecoverPassword: Boolean(sendEmail),
    auth: betterAuth({
      appName: siteConfig.name,
      baseURL: authOrigin,
      basePath: appRoutes.authApi,
      secret: authSecret,
      database: db,
      emailAndPassword: {
        enabled: true,
        minPasswordLength: authConfig.minimumPasswordLength,
        disableSignUp: !canRegister,
        requireEmailVerification: !preview,
        resetPasswordTokenExpiresIn: authConfig.emailLinkExpiresInSeconds,
        revokeSessionsOnPasswordReset: true,
        ...(sendEmail && {
          sendResetPassword: ({ user, url }) =>
            sendEmail('recovery', user.email, url),
        }),
      },
      emailVerification: sendEmail && {
        sendOnSignUp: !preview,
        sendOnSignIn: !preview,
        expiresIn: authConfig.emailLinkExpiresInSeconds,
        async sendVerificationEmail({ user, url }) {
          const link = new URL(url);
          link.searchParams.set(
            'callbackURL',
            `${appRoutes.login}?notice=${authConfig.emailVerifiedNotice}`,
          );
          await sendEmail('verification', user.email, link.href);
        },
      },
      rateLimit: { storage: 'database' },
      advanced: {
        database: { generateId: 'uuid' },
        ipAddress: { ipAddressHeaders: [authConfig.clientIpHeader] },
        backgroundTasks: { handler: waitUntil },
      },
      plugins: [nextCookies()],
    }),
  };
}

export const getViewer = cache(async (requestHeaders?: Headers) => {
  const context = await getAuthContext();
  const session =
    context &&
    (await context.auth.api.getSession({
      headers: requestHeaders ?? (await headers()),
    }));
  return { context, user: session?.user ?? null };
});
