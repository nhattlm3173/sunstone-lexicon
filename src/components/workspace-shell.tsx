"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { PendingNavigation, WorkspacePage } from "@/components/navigation-loading-context";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { StudyLoadingContent } from "@/components/study-loading-content";
import { Layout } from "@/components/ui/layout";
import { getWorkspaceSection } from "@/components/workspace-navigation";
import styles from "./workspace-shell.module.css";

export function WorkspaceShell({ children, workspace, pending }: {
  children: ReactNode;
  workspace?: WorkspacePage;
  pending: PendingNavigation | null;
}) {
  const pathname = usePathname();
  const inline = pending?.presentation === "inline" ? pending : null;
  const current = inline?.section ?? workspace?.current ?? getWorkspaceSection(pathname ?? "");

  return (
    <Layout className={styles.shell} data-workspace-shell="" data-inline-pending={inline ? "" : undefined}>
      <SiteHeader current={current} email={workspace?.email} />
      <Layout hidden={Boolean(inline)}>{children}</Layout>
      {inline && (
        <Layout as="main" className={styles.inlineLoading} data-navigation-loading="inline">
          <StudyLoadingContent label="Đang mở trang…" />
        </Layout>
      )}
      <SiteFooter current={current} />
    </Layout>
  );
}
