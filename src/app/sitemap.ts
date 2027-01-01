import type { MetadataRoute } from 'next';
import { appRoutes } from '@/lib/app-config';
import {
  publicTopicHref,
  publicWordHref,
  publicTopics,
  publicWordIds,
} from '@/lib/public-vocabulary';
import { absoluteUrl, indexableBuild } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexableBuild) return [];
  const paths = [
    appRoutes.home,
    appRoutes.demo,
    appRoutes.publicVocabulary,
    ...publicTopics.map(({ id }) => publicTopicHref(id)),
    ...publicWordIds.map(publicWordHref),
  ];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
