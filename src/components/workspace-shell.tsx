'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import type {
  PendingNavigation,
  WorkspacePage,
} from '@/components/navigation-loading-context';
import { SiteFooter, SiteHeader } from '@/components/site-header';
import { Layout } from '@/components/ui/layout';
import { useExpireFolderReturn } from '@/components/virtual-cabinet/hooks/use-folder-return';
import { getWorkspaceSection } from '@/components/workspace-navigation';
import styles from './workspace-shell.module.css';

export function WorkspaceShell({
  children,
  workspace,
  pending,
}: {
  children: ReactNode;
  workspace?: WorkspacePage;
  pending: PendingNavigation | null;
}) {
  const pathname = usePathname();
  useExpireFolderReturn(pathname);
  const inline = pending?.presentation === 'inline' ? pending : null;
  const current =
    inline?.section ??
    workspace?.current ??
    getWorkspaceSection(pathname ?? '');

  return (
    <Layout
      className={styles.shell}
      data-workspace-shell=""
      data-inline-pending={inline ? '' : undefined}
    >
      <SiteHeader current={current} displayName={workspace?.displayName} />
      {children}
      <SiteFooter current={current} />
    </Layout>
  );
}
