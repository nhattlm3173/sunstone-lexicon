"use client";

import { useNavigationLoading } from "@/components/navigation-loading-context";
import { PageMain } from "@/components/page-main";
import { StudyLoadingContent } from "@/components/study-loading-content";
import styles from "./study-loading.module.css";

export function StudyLoading({ focused = false, label = "Đang mở sổ học của bạn…" }: {
  focused?: boolean;
  label?: string;
}) {
  const navigating = useNavigationLoading();
  if (navigating) return null;

  return (
    <PageMain layout={focused ? "focused" : "container"} className={styles.fallback}>
      <StudyLoadingContent label={label} />
    </PageMain>
  );
}
