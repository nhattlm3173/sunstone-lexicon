import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getTopicIdentity, requireUser } from '@/lib/data';

export default async function LearnLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ topic: string }>;
}) {
  const [{ db }, { topic }] = await Promise.all([requireUser(), params]);
  if (!(await getTopicIdentity(db, topic))) notFound();
  return children;
}
