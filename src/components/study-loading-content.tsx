"use client";

import { StudyLoadingAnimation } from "@/components/study-loading-animation";

export function StudyLoadingContent({ label }: { label: string }) {
  return <section className="study-loading" role="status" aria-live="polite">
    <div className="study-loading-illustration" aria-hidden="true"><StudyLoadingAnimation /></div>
    <h1>{label}</h1>
  </section>;
}
