'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  NavigationActionsContext,
  NavigationStateContext,
  type PendingNavigation,
  type WorkspacePage,
} from '@/components/navigation-loading-context';
import { StudyLoadingContent } from '@/components/study-loading-content';
import { Layout } from '@/components/ui/layout';
import { WorkspaceShell } from '@/components/workspace-shell';
import { workspaceConfig } from '@/lib/app-config';
import styles from './study-loading.module.css';

export function NavigationLoadingProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [pending, setPending] = useState<PendingNavigation | null>(null);
  const [workspace, setWorkspace] = useState<WorkspacePage>();
  const start = useCallback(
    (navigation: PendingNavigation) => setPending(navigation),
    [],
  );
  const cancel = useCallback(() => setPending(null), []);
  const finish = useCallback((nextWorkspace?: WorkspacePage) => {
    setWorkspace(nextWorkspace);
    setPending(null);
  }, []);
  const actions = useMemo(
    () => ({ start, cancel, finish }),
    [start, cancel, finish],
  );

  useEffect(() => {
    if (!pending) return;
    const timeout = window.setTimeout(
      cancel,
      workspaceConfig.navigationTimeoutMs,
    );
    return () => window.clearTimeout(timeout);
  }, [pending, cancel]);

  return (
    <NavigationActionsContext.Provider value={actions}>
      <NavigationStateContext.Provider value={pending}>
        <WorkspaceShell workspace={workspace} pending={pending}>
          {children}
        </WorkspaceShell>
        {pending && (
          <Layout className={styles.overlay} data-navigation-loading="overlay">
            <StudyLoadingContent
              label="Đang mở trang…"
              className={styles.overlayIndicator}
            />
          </Layout>
        )}
      </NavigationStateContext.Provider>
    </NavigationActionsContext.Provider>
  );
}
