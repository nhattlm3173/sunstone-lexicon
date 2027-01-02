import { notFound } from 'next/navigation';
import {
  findPublicWordTopic,
  getPublicWord,
  publicWordHref,
  publicWordIds,
} from '@/lib/public-vocabulary';
import { privateMetadata, publicMetadata } from '@/lib/seo';
import { PublicWordView } from './components/public-word-view';

type WordProps = { params: Promise<{ wordId: string }> };

export function generateStaticParams() {
  return publicWordIds.map((wordId) => ({ wordId }));
}

export async function generateMetadata({ params }: WordProps) {
  const { wordId } = await params;
  const word = getPublicWord(wordId);
  if (!word) return privateMetadata('Không tìm thấy từ');
  const meanings = word.senses.map(({ meaning }) => meaning).join('; ');
  const details = word.note
    ? 'Xem ví dụ Anh–Việt, cụm từ thường gặp và lưu ý cách dùng.'
    : 'Xem ví dụ Anh–Việt và cụm từ thường gặp.';
  return publicMetadata(
    publicWordHref(wordId),
    `${word.term} là gì? Nghĩa và ví dụ TOEIC`,
    `Nghĩa của ${word.term}: ${meanings}. ${details}`,
  );
}

export default async function PublicWordPage({ params }: WordProps) {
  const { wordId } = await params;
  const word = getPublicWord(wordId);
  const topic = findPublicWordTopic(wordId);
  if (!word || !topic) notFound();
  return <PublicWordView word={word} wordId={wordId} topic={topic} />;
}
