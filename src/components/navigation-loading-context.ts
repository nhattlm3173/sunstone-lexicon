'use client';

import { createContext, useContext } from 'react';
import type { SiteSection } from '@/components/workspace-navigation';

export type WorkspacePage = { current: SiteSection; displayName?: string };
export type PendingNavigation =
  | { presentation: 'inline'; section: SiteSection }
  | { presentation: 'overlay'; filingTopics?: boolean };

type NavigationActions = {
  start: (pending: PendingNavigation) => void;
  cancel: () => void;
  finish: (workspace?: WorkspacePage) => void;
};

export const NavigationActionsContext = createContext<NavigationActions | null>(
  null,
);
export const NavigationStateContext = createContext<PendingNavigation | null>(
  null,
);
export const RoutePreviewContext = createContext(false);

export function useNavigationActions() {
  const actions = useContext(NavigationActionsContext);
  if (!actions)
    throw new Error(
      'Navigation actions must be used inside NavigationLoadingProvider.',
    );
  return actions;
}

export function useNavigationLoading() {
  return useContext(NavigationStateContext);
}
