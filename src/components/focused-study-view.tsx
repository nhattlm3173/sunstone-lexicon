import type { ComponentProps } from 'react';
import { PageMain } from '@/components/page-main';
import { SessionTopbar } from '@/components/session-topbar';
import { StudySession } from '@/components/study-session';

export function FocusedStudyView({
  backHref,
  ...session
}: ComponentProps<typeof StudySession> & { backHref: string }) {
  return (
    <PageMain
      layout="focused"
      navigationKey={`${backHref}:${session.mode ?? 'learn'}`}
    >
      <SessionTopbar href={backHref} />
      <StudySession {...session} />
    </PageMain>
  );
}
