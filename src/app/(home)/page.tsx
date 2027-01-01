import { HomeView } from '../_home/components/home-view';
import { getViewer } from '@/lib/auth/server';
import { appRoutes, siteConfig } from '@/lib/app-config';
import { publicMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { user } = await getViewer();
  const metadata = publicMetadata(
    appRoutes.home,
    siteConfig.homeTitle,
    siteConfig.description,
  );
  return user
    ? {
        ...metadata,
        title: { absolute: `Tổng quan học tập — ${siteConfig.name}` },
      }
    : metadata;
}

export default async function HomePage() {
  const { user } = await getViewer();
  return user ? <HomeView userId={user.id} displayName={user.name} /> : null;
}
