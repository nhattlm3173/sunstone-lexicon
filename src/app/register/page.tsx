import { redirect } from 'next/navigation';
import { appRoutes } from '@/lib/app-config';
import { getViewer } from '@/lib/auth/server';
import { privateMetadata } from '@/lib/seo';
import { RegisterView } from './components/register-view';

export const dynamic = 'force-dynamic';
export const metadata = privateMetadata('Đăng ký');

export default async function RegisterPage() {
  const { context, user } = await getViewer();
  if (user) redirect(appRoutes.home);

  return <RegisterView canRegister={context?.canRegister ?? false} />;
}
