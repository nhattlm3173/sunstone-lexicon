import { SessionTopbar } from "@/components/session-topbar";
import { StudySession } from "@/components/study-session";
import { PageReady } from "@/components/page-ready";
import type { ComponentProps } from "react";

export function FocusedStudyView({ backHref, ...session }: ComponentProps<typeof StudySession> & { backHref: string }) {
  return <main className="focused-main" id="main-content"><PageReady navigationKey={`${backHref}:${session.mode ?? "learn"}`} /><SessionTopbar href={backHref} /><StudySession {...session} /></main>;
}
