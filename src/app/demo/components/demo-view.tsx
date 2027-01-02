import type { ReactNode } from 'react';
import { AppLink } from '@/components/app-link';
import { ContentSection } from '@/components/content-section';
import { PageMain } from '@/components/page-main';
import { SearchLanding } from '@/components/search-landing';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { appRoutes, locales } from '@/lib/app-config';
import { publicWordHref } from '@/lib/public-vocabulary';
import styles from './demo-view.module.css';

export function DemoView({ children }: { children: ReactNode }) {
  return (
    <PageMain layout="focused">
      <SearchLanding />
      <Heading as="h1" className={styles.title}>
        Học thử từ vựng TOEIC
      </Heading>
      <Layout className={styles.round}>{children}</Layout>
      <ContentSection id="demo-words-title" title="Từ vựng trong bài học thử">
        <Text as="p">
          Sáu thẻ bao gồm{' '}
          <AppLink href={publicWordHref('agenda')} lang={locales.english}>
            agenda
          </AppLink>{' '}
          (chương trình họp),{' '}
          <AppLink href={publicWordHref('invoice')} lang={locales.english}>
            invoice
          </AppLink>{' '}
          (hóa đơn),{' '}
          <AppLink href={publicWordHref('reschedule')} lang={locales.english}>
            reschedule
          </AppLink>{' '}
          (dời lịch) và ba nghĩa của{' '}
          <AppLink href={publicWordHref('order')} lang={locales.english}>
            order
          </AppLink>{' '}
          (đơn đặt hàng, thứ tự và đặt mua).
        </Text>
        <AppLink className="text-link" href={appRoutes.publicVocabulary}>
          Xem từ vựng theo chủ đề
        </AppLink>
      </ContentSection>
    </PageMain>
  );
}
