import { locales } from '@/lib/app-config';
import { partLabel } from '@/lib/part-of-speech';
import { topicHref } from '@/lib/vocabulary-path';
import { BackLink } from '@/components/back-link';
import { PaperHeading, PaperHero, PaperTag } from '@/components/paper';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { VocabularyFrequencyTag } from '@/components/vocabulary-frequency-tag';
import { levelLabel, type Vocabulary } from '@/lib/types';
import { getVocabularyFrequency } from '@/lib/vocabulary-frequency';
import styles from './word-profile.module.css';

type HeroWord = Pick<
  Vocabulary,
  | 'term'
  | 'topic_id'
  | 'topic'
  | 'ipa'
  | 'part_of_speech'
  | 'level'
  | 'meaning_vi'
>;

export function WordProfileHero({
  word,
  backHref = topicHref(word.topic_id),
}: {
  word: HeroWord;
  backHref?: string;
}) {
  const frequencies = getVocabularyFrequency(word.term);
  return (
    <PaperHero labelledBy="word-title" className={styles.receipt}>
      <Layout as="header" className={styles.receiptHeader}>
        <BackLink href={backHref}>{word.topic}</BackLink>
        {word.level !== 'unrated' && (
          <PaperTag className={styles.receiptLevel}>
            {levelLabel[word.level]}
          </PaperTag>
        )}
      </Layout>
      <PaperHeading
        as="h1"
        id="word-title"
        lang={locales.english}
        className={styles.term}
      >
        {word.term}
      </PaperHeading>
      <Text as="p" className={styles.pronunciation}>
        <Text>{partLabel(word.part_of_speech)}</Text>
        {word.ipa && <Text>{word.ipa}</Text>}
      </Text>
      {frequencies.length > 0 && (
        <Layout className={styles.tags}>
          {frequencies.map((frequency) => (
            <VocabularyFrequencyTag
              key={frequency.source}
              frequency={frequency}
            />
          ))}
        </Layout>
      )}
      <Layout
        as="section"
        aria-labelledby="word-meaning"
        className={styles.receiptMeaning}
      >
        <Heading id="word-meaning">Nghĩa tiếng Việt</Heading>
        <Text as="p" className={styles.meaning}>
          {word.meaning_vi}
        </Text>
      </Layout>
    </PaperHero>
  );
}
