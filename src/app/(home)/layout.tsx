import type { ReactNode } from 'react';
import { getViewer } from '@/lib/auth/server';
import { GuestHome } from '../_home/components/guest-home';

export default async function HomeLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { context, user } = await getViewer();
  // The guest page must be visible before any streamed dashboard fallback.
  return user ? children : <GuestHome configured={Boolean(context)} />;
}
