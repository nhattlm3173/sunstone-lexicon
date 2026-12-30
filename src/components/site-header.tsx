import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { AppLink as Link } from "@/components/app-link";
import { PaperStapler } from "@/components/paper-stapler";
import { SignOutForm } from "@/components/sign-out-form";
import type { SiteSection } from "@/components/workspace-navigation";
import { appRoutes, siteConfig } from "@/lib/app-config";
import { BookOpen, LayoutGrid, RotateCcw, Zap } from "lucide-react";
import styles from "./workspace-shell.module.css";

const sections = [
  { key: "home", href: appRoutes.home, label: "Tổng quan", Icon: LayoutGrid },
  { key: "library", href: appRoutes.library, label: "Bộ từ", Icon: BookOpen },
  { key: "practice", href: appRoutes.practice, label: "Luyện", Icon: Zap },
  { key: "review", href: appRoutes.review, label: "Ôn tập", Icon: RotateCcw },
] as const;

function SiteTabs({ current, mobile }: { current?: SiteSection; mobile?: boolean }) {
  return (
    <Layout as="nav" className={mobile ? styles.mobileTabs : `main-nav ${styles.desktopTabs}`} aria-label="Điều hướng chính">
      {sections.map(({ key, href, label, Icon }) => (
        <Link key={key} href={href} prefetch={true} aria-current={current === key ? "page" : undefined}>
          <Icon size={18} aria-hidden="true" />
          <Text>{label}</Text>
        </Link>
      ))}
    </Layout>
  );
}

export function SiteHeader({ email, current }: { email?: string; current?: SiteSection }) {
  return (
    <Layout as="header" className={`site-header ${styles.header}`} data-workspace-header="">
      <Layout className={`header-inner ${styles.headerInner}`}>
        <Layout className={styles.brand}>
          <PaperStapler />
          <Text>{siteConfig.title}</Text>
        </Layout>
        <SiteTabs current={current} />
        <Layout className={styles.account}>
          {email && <Text className={styles.email} title={email}>{email}</Text>}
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
