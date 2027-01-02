import type { MetadataRoute } from 'next';
import { appRoutes, locales, siteConfig } from '@/lib/app-config';
import { browserColors } from '@/lib/browser-colors.generated';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: 'Sunstone',
    description: siteConfig.description,
    lang: locales.vietnamese,
    start_url: appRoutes.home,
    display: 'standalone',
    background_color: browserColors.light,
    theme_color: browserColors.light,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
