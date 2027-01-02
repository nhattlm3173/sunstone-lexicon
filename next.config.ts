import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import { appRoutes, siteConfig } from './src/lib/app-config';

initOpenNextCloudflareForDev();

const productionHost = new URL(siteConfig.origin).hostname.replaceAll(
  '.',
  '\\.',
);
// Workers Builds supplies the Git branch. A local production build must opt in explicitly.
const branch = process.env.WORKERS_CI_BRANCH;
const indexableBuild =
  process.env.NODE_ENV === 'production' &&
  (branch ? branch === 'main' : process.env.SITE_INDEXING === 'true');
const noIndex = [{ key: 'X-Robots-Tag', value: 'noindex' }];
const privateRoutes = [
  appRoutes.login,
  appRoutes.register,
  appRoutes.library,
  appRoutes.learn,
  appRoutes.words,
  appRoutes.practice,
  appRoutes.review,
  '/api',
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Keep prerendered pages and runtime responses on the same build policy.
  env: { SITE_INDEXABLE_BUILD: String(indexableBuild) },
  async headers() {
    return [
      {
        source: '/:path*',
        missing: indexableBuild
          ? [{ type: 'host', value: productionHost }]
          : [],
        headers: noIndex,
      },
      ...privateRoutes.map((route) => ({
        source: `${route}/:path*`,
        headers: noIndex,
      })),
      {
        source: appRoutes.passwordRecovery,
        headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }],
      },
    ];
  },
};

export default nextConfig;
