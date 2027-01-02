'use client';

import { useContext, useEffect } from 'react';
import {
  RoutePreviewContext,
  useNavigationActions,
  type WorkspacePage,
} from '@/components/navigation-loading-context';

export function PageReady({
  navigationKey,
  workspace,
}: {
  navigationKey?: string;
  workspace?: WorkspacePage;
}) {
  const { finish } = useNavigationActions();
  const preview = useContext(RoutePreviewContext);
  useEffect(() => {
    if (!preview) finish(workspace);
  }, [finish, navigationKey, preview, workspace]);
  return null;
}
