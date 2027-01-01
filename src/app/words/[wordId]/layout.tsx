import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getWordVocabulary, requireUser } from '@/lib/data';

export default async function WordLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ wordId: string }>;
}) {
  const [{ db }, { wordId }] = await Promise.all([requireUser(), params]);
  if (!(await getWordVocabulary(db, wordId.toLowerCase())).length) notFound();
  return children;
}
