import { appRoutes } from '@/lib/app-config';
import { demoSeo, publicMetadata } from '@/lib/seo';
import { PageReady } from '@/components/page-ready';
import { DemoSession } from './components/demo-session';

export const metadata = publicMetadata(
  appRoutes.demo,
  demoSeo.title,
  demoSeo.description,
);

export default function DemoPage() {
  return (
    <>
      <PageReady navigationKey={appRoutes.demo} />
      <DemoSession />
    </>
  );
}
