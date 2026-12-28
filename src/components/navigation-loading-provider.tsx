"use client";

import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const LoadingContent = lazy(() => import("@/components/study-loading-content").then((module) => ({ default: module.StudyLoadingContent })));

type NavigationActions = { start: () => void; finish: () => void };
const NavigationActionsContext = createContext<NavigationActions | null>(null);
const NavigationStateContext = createContext(false);

export function useNavigationActions() {
  const actions = useContext(NavigationActionsContext);
  if (!actions) throw new Error("Navigation actions must be used inside NavigationLoadingProvider.");
  return actions;
}

export function useNavigationLoading() {
  return useContext(NavigationStateContext);
}

export function NavigationLoadingProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const start = useCallback(() => setActive(true), []);
  const finish = useCallback(() => setActive(false), []);
  const actions = useMemo(() => ({ start, finish }), [start, finish]);

  useEffect(() => {
    if (!active) return;
    const timeout = window.setTimeout(finish, 20_000);
    return () => window.clearTimeout(timeout);
  }, [active, finish]);

  return <NavigationActionsContext.Provider value={actions}>
    <NavigationStateContext.Provider value={active}>
      {children}
      {active && <div className="navigation-pending">
        <Suspense fallback={<div className="navigation-pending-fallback" role="status"><span className="navigation-pending-icon" aria-hidden="true" /><span>Đang mở trang…</span></div>}>
          <LoadingContent label="Đang mở trang…" overlay />
        </Suspense>
      </div>}
    </NavigationStateContext.Provider>
  </NavigationActionsContext.Provider>;
}
