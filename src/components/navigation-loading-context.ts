"use client";

import { createContext, useContext } from "react";
import type { SiteSection } from "@/components/workspace-navigation";

export type WorkspacePage = { current: SiteSection; email?: string };
export type PendingNavigation = { presentation: "inline"; section: SiteSection } | { presentation: "overlay" };

type NavigationActions = {
  start: (pending: PendingNavigation) => void;
  finish: (workspace?: WorkspacePage) => void;
};

export const NavigationActionsContext = createContext<NavigationActions | null>(null);
export const NavigationStateContext = createContext(false);

export function useNavigationActions() {
  const actions = useContext(NavigationActionsContext);
  if (!actions) throw new Error("Navigation actions must be used inside NavigationLoadingProvider.");
  return actions;
}

export function useNavigationLoading() {
  return useContext(NavigationStateContext);
}
