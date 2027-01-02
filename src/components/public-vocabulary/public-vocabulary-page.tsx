import type { ReactNode } from 'react';
import { ActionLink } from '@/components/action-link';
import { AppLink } from '@/components/app-link';
import { JsonLd } from '@/components/json-ld';
import { PageMain } from '@/components/page-main';
import { SearchLanding } from '@/components/search-landing';
import { Layout, List, ListItem } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { appRoutes } from '@/lib/app-config';
import { breadcrumbData, type Breadcrumb } from '@/lib/seo';
import styles from './public-vocabulary.module.css';

export const vocabularyBreadcrumb: Breadcrumb = {
  label: 'Từ vựng TOEIC',
  href: appRoutes.publicVocabulary,
};

export function PublicVocabularyPage({
  trail,
  header,
  children,
}: {
  trail: readonly [Breadcrumb, ...Breadcrumb[]];
  header: ReactNode;
  children: ReactNode;
}) {
  const crumbs = [{ label: 'Trang chủ', href: appRoutes.home }, ...trail];
  const current = crumbs[crumbs.length - 1];
  return (
    <PageMain navigationKey={current.href}>
      <SearchLanding />
      <JsonLd data={breadcrumbData(crumbs)} />
      {trail.length > 1 && (
        <Layout as="nav" aria-label="Đường dẫn trang">
          <List as="ol" className={styles.breadcrumbs}>
            {crumbs.map(({ label, href }) => (
              <ListItem key={href}>
                {href === current.href ? (
                  <Text aria-current="page">{label}</Text>
                ) : (
                  <AppLink href={href}>{label}</AppLink>
                )}
              </ListItem>
            ))}
          </List>
        </Layout>
      )}
      {header}
      {children}
      <Layout className="mt-6">
        <ActionLink href={appRoutes.demo}>Học thử bằng flashcard</ActionLink>
      </Layout>
    </PageMain>
  );
}
