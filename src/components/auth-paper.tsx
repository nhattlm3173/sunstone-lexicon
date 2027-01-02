import type { ReactNode } from 'react';
import { BackLink } from '@/components/back-link';
import { PageMain } from '@/components/page-main';
import { PaperHero, PaperPanel } from '@/components/paper';
import { BrandMark } from '@/components/brand-mark';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';

export function AuthPaper({
  title,
  navigationKey,
  backHref,
  backLabel,
  children,
}: {
  title: string;
  navigationKey: string;
  backHref: string;
  backLabel: string;
  children: ReactNode;
}) {
  return (
    <PageMain
      layout="container"
      className="auth-desk"
      navigationKey={navigationKey}
    >
      <BackLink href={backHref}>{backLabel}</BackLink>
      <PaperHero labelledBy="auth-title" className="auth-desk-panel">
        <Layout className="auth-desk-copy">
          <Text as="p" className="paper-heading">
            Học tiếp từ đã lưu
          </Text>
          <Text as="p">
            Tiến độ và lịch ôn của bạn dùng được trên các thiết bị.
          </Text>
          <BrandMark />
        </Layout>
        <PaperPanel className="auth-card">
          <Heading as="h1" id="auth-title">
            {title}
          </Heading>
          {children}
        </PaperPanel>
      </PaperHero>
    </PageMain>
  );
}
