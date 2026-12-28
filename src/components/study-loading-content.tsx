"use client";

import { StudyLoadingAnimation } from "@/components/study-loading-animation";
import { useNavigationLoading } from "@/components/navigation-loading-provider";

export function StudyLoadingContent({ label, overlay = false }: { label: string; overlay?: boolean }) {
  const navigating = useNavigationLoading();
  if (navigating && !overlay) return null;
  return <section className="study-loading" role="status" aria-live="polite">
    <div className="study-loading-illustration" aria-hidden="true"><StudyLoadingAnimation /></div>
    <h1>{label}</h1>
  </section>;
}
