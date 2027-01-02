import type { ReactNode } from 'react';
import { requireUser } from '@/lib/data';

export async function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Redirect before a route-level loading boundary starts the response.
  await requireUser();
  return children;
}
