import "server-only";

import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { appRoutes, authConfig, siteConfig } from "@/lib/app-config";
import { getServerEnv } from "@/lib/server-env";

export async function getAuthContext() {
  const { db, authSecret, authOrigin, preview } = await getServerEnv();
  if (!db || !authOrigin || !authSecret) return null;

  return {
    db,
    auth: betterAuth({
      appName: siteConfig.name,
      baseURL: authOrigin,
      basePath: appRoutes.authApi,
      secret: authSecret,
      database: db,
      emailAndPassword: {
        enabled: true,
        minPasswordLength: authConfig.minimumPasswordLength,
        disableSignUp: !preview,
        requireEmailVerification: !preview,
      },
      rateLimit: { storage: "database" },
      advanced: {
        database: { generateId: "uuid" },
        ipAddress: { ipAddressHeaders: [authConfig.clientIpHeader] },
      },
      plugins: [nextCookies()],
    }),
  };
}

export async function getViewer(requestHeaders?: Headers) {
  const context = await getAuthContext();
  const session = context && await context.auth.api.getSession({
    headers: requestHeaders ?? await headers(),
  });
  return { context, user: session?.user ?? null };
}
