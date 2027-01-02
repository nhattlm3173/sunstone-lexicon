import { Text } from '@/components/ui/typography';
import { Layout } from '@/components/ui/layout';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type DeskWord = { topic: string; term: string; meaning: string };

function DeskPaper({ word, className }: { word: DeskWord; className: string }) {
  return (
    <Text className={cn('desk-paper', className)}>
      <Text as="small">{word.topic}</Text>
      <Text as="strong">{word.term}</Text>
      <Text>{word.meaning}</Text>
    </Text>
  );
}

export function DeskPapers({
  word,
  supportingWord,
  children,
}: {
  word: DeskWord;
  supportingWord?: DeskWord;
  children?: ReactNode;
}) {
  return (
    <Layout
      className={cn('desk-papers', children && 'desk-papers-with-mascot')}
      aria-hidden="true"
    >
      <Text className="desk-paper desk-paper-back" />
      {supportingWord && (
        <DeskPaper className="desk-paper-middle" word={supportingWord} />
      )}
      <DeskPaper className="desk-paper-front" word={word} />
      {children}
    </Layout>
  );
}
