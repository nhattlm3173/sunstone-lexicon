"use client";

import Link, { useLinkStatus } from "next/link";
import { lazy, Suspense, type ComponentProps } from "react";
import { createPortal } from "react-dom";

const LoadingContent = lazy(() => import("@/components/study-loading-content").then((module) => ({ default: module.StudyLoadingContent })));

function NavigationPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return createPortal(
    <div className="navigation-pending">
      <Suspense fallback={<div className="navigation-pending-fallback" role="status"><span className="navigation-pending-icon" aria-hidden="true" /><span>Đang mở trang…</span></div>}>
        <LoadingContent label="Đang mở trang…" />
      </Suspense>
    </div>,
    document.body,
  );
}

export function AppLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<NavigationPending /></Link>;
}
