import 'server-only';

import type {
  AnalyticsEngineDataset,
  D1Database,
  ExecutionContext,
} from '@cloudflare/workers-types';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { runtimeConfig } from '@/lib/app-config';

declare global {
  interface CloudflareEnv {
    DB?: D1Database;
    BETTER_AUTH_URL?: string;
    BETTER_AUTH_SECRET?: string;
    BETTER_AUTH_PREVIEW?: string;
    AUTH_EMAIL_FROM?: string;
    RESEND_API_KEY?: string;
    SEARCH_ANALYTICS?: AnalyticsEngineDataset;
  }
}

export async function getServerEnv() {
  const { env, ctx } = await getCloudflareContext<
    Record<string, unknown>,
    ExecutionContext
  >({ async: true });
  const isDevelopment = process.env.NODE_ENV === runtimeConfig.development;

  return {
    db: env.DB,
    authSecret: env.BETTER_AUTH_SECRET,
    authOrigin: isDevelopment
      ? (process.env.BETTER_AUTH_URL ?? runtimeConfig.localOrigin)
      : env.BETTER_AUTH_URL,
    preview: env.BETTER_AUTH_PREVIEW === 'true',
    emailFrom: env.AUTH_EMAIL_FROM,
    resendApiKey: env.RESEND_API_KEY,
    searchAnalytics: env.SEARCH_ANALYTICS,
    waitUntil: (promise: Promise<unknown>) => ctx.waitUntil(promise),
  };
}
