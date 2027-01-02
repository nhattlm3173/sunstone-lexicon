import { appRoutes } from '@/lib/app-config';
import { DataState } from '@/components/data-state';
import { ArrowLeft } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { PageMain } from '@/components/page-main';
import { PaperHero } from '@/components/paper';

export function NotFoundView() {
  return (
    <PageMain navigationKey="not-found">
      <PaperHero className="mt-4 md:mt-8" labelledBy="not-found-title">
        <DataState
          kind="error"
          heading="h1"
          titleId="not-found-title"
          title="Trang này nghỉ phép rồi"
          hint="Địa chỉ không tồn tại hoặc đã đổi chỗ."
          action={
            <ActionLink variant="outline" href={appRoutes.home}>
              <ArrowLeft aria-hidden="true" /> Về trang chủ
            </ActionLink>
          }
        />
      </PaperHero>
    </PageMain>
  );
}
