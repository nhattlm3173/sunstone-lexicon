import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { AppLink as Link } from '@/components/app-link';
import { AppBrand } from '@/components/app-brand';
import { SignOutForm } from '@/components/sign-out-form';
import type { SiteSection } from '@/components/workspace-navigation';
import { appRoutes } from '@/lib/app-config';
import { BookOpen, LayoutGrid, RotateCcw, Zap } from 'lucide-react';
import styles from './workspace-shell.module.css';

const sections = [
  { key: 'home', href: appRoutes.home, label: 'Tổng quan', Icon: LayoutGrid },
  { key: 'library', href: appRoutes.library, label: 'Bộ từ', Icon: BookOpen },
  { key: 'practice', href: appRoutes.practice, label: 'Luyện', Icon: Zap },
  { key: 'review', href: appRoutes.review, label: 'Ôn tập', Icon: RotateCcw },
] as const;

function SiteTabs({
  current,
  mobile,
}: {
  current?: SiteSection;
  mobile?: boolean;
}) {
  return (
    <Layout
      as="nav"
      className={mobile ? styles.mobileTabs : `main-nav ${styles.desktopTabs}`}
      aria-label="Điều hướng chính"
    >
      {sections.map(({ key, href, label, Icon }) => (
        <Link
          key={key}
          href={href}
          prefetch={true}
          aria-current={current === key ? 'page' : undefined}
        >
          <Icon size={18} aria-hidden="true" />
          <Text>{label}</Text>
        </Link>
      ))}
    </Layout>
  );
}

export function SiteHeader({
  displayName,
  current,
}: {
  displayName?: string;
  current?: SiteSection;
}) {
  const name = displayName?.trim();
  const greeting = name === 'Người học' || name?.includes('@') ? 'bạn' : name;
  return (
    <Layout
      as="header"
      className={`site-header ${styles.header}`}
      data-workspace-header=""
    >
      <Layout className={`header-inner ${styles.headerInner}`}>
        <AppBrand />
        <SiteTabs current={current} />
        <Layout className={styles.account}>
          {greeting && (
            <Text className={styles.displayName} title={greeting}>
              Xin chào, <Text as="strong">{greeting}!</Text>
            </Text>
          )}
          <SignOutForm />
        </Layout>
      </Layout>
    </Layout>
  );
}

export function SiteFooter({ current }: { current?: SiteSection }) {
  return (
    <Layout as="footer" className={styles.footer} data-workspace-footer="">
      <SiteTabs current={current} mobile />
    </Layout>
  );
}
