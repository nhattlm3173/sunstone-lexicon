"use client";

import type { ReactNode } from "react";
import { RoutePreviewContext, useNavigationLoading } from "@/components/navigation-loading-context";
import { PageMain } from "@/components/page-main";
import { StudyLoadingContent } from "@/components/study-loading-content";
import styles from "./study-loading.module.css";

export function StudyLoading({ focused = false, label = "Đang mở sổ học của bạn…", children }: {
  focused?: boolean;
  label?: string;
  children?: ReactNode;
}) {
  const pending = useNavigationLoading();
  if (pending?.presentation === "overlay") return null;
  if (pending?.presentation === "inline" && children) {
    // The destination owns PageReady. Its preview has no account or data.
    return (
      <RoutePreviewContext.Provider value={true}>{children}</RoutePreviewContext.Provider>
    );
  }

  return (
    <PageMain layout={focused ? "focused" : "container"} className={styles.fallback}>
      <StudyLoadingContent label={label} />
    </PageMain>
  );
}
