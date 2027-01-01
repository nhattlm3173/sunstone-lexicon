import type { MetadataRoute } from 'next';
import { absoluteUrl, indexableBuild } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: indexableBuild ? absoluteUrl('/sitemap.xml') : undefined,
  };
}
