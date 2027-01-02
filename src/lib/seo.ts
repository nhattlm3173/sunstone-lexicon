import type { Metadata } from 'next';
import { appRoutes, locales, siteConfig } from './app-config';

export const indexableBuild = process.env.SITE_INDEXABLE_BUILD === 'true';

const shareImage = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: `${siteConfig.name} – Học từ vựng TOEIC cùng Sunny`,
};

export const demoSeo = {
  title: 'Học thử từ vựng TOEIC với 6 thẻ công việc',
  description:
    'Thử 6 thẻ từ tiếng Anh về công việc, phân biệt 3 nghĩa của order qua ví dụ song ngữ và tự kiểm tra ngay. Không cần tài khoản.',
};

export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.origin).href;
}

export function publicMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const url = absoluteUrl(path);
  const shareTitle = `${title} — ${siteConfig.name}`;
  return {
    title: path === appRoutes.home ? { absolute: shareTitle } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      title: shareTitle,
      description,
      url,
      locale: locales.vietnameseFormat.replace('-', '_'),
      images: [shareImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [shareImage],
    },
  };
}

export function privateMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: true } };
}

export type Breadcrumb = { label: string; href: string };

export function breadcrumbData(items: readonly Breadcrumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ href, label }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: label,
      item: absoluteUrl(href),
    })),
  };
}
