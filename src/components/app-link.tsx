'use client';

import Link, { type LinkProps } from 'next/link';
import type { ComponentProps } from 'react';
import { useNavigationActions } from '@/components/navigation-loading-context';
import { getWorkspaceDestination } from '@/components/workspace-navigation';
import { appRoutes } from '@/lib/app-config';

export function AppLink({
  children,
  onNavigate,
  href,
  ...props
}: ComponentProps<typeof Link>) {
  const { start, cancel } = useNavigationActions();
  const handleNavigate: NonNullable<LinkProps['onNavigate']> = (event) => {
    let cancelled = false;
    onNavigate?.({
      preventDefault: () => {
        cancelled = true;
        event.preventDefault();
      },
    });
    if (cancelled) return;
    if (typeof href === 'string') {
      const target = new URL(href, window.location.href);
      if (
        target.pathname === window.location.pathname &&
        target.search === window.location.search
      ) {
        // Returning to the mounted page may never trigger PageReady again.
        cancel();
        return;
      }
      const section = getWorkspaceDestination(target);
      const fromWorkspace = document.querySelector(
        '[data-workspace-page], [data-inline-pending]',
      );
      if (section && fromWorkspace) {
        start({ presentation: 'inline', section });
        return;
      }
      if (
        window.location.pathname === appRoutes.home &&
        target.pathname === appRoutes.publicVocabulary
      ) {
        start({ presentation: 'overlay', filingTopics: true });
        return;
      }
    }
    start({ presentation: 'overlay' });
  };
  return (
    <Link {...props} href={href} onNavigate={handleNavigate}>
      {children}
    </Link>
  );
}
