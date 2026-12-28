import { SessionTopbar } from "@/components/session-topbar";
import { StudySession } from "@/components/study-session";
import type { ComponentProps } from "react";

export function FocusedStudyView({ backHref, ...session }: ComponentProps<typeof StudySession> & { backHref: string }) {
  return <main className="focused-main" id="main-content"><SessionTopbar href={backHref} /><StudySession {...session} /></main>;
}
