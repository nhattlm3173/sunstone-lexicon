import { locales } from '@/lib/app-config';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { ExternalLink } from '@/components/external-link';
import { PaperPanel } from '@/components/paper';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import type { PublicWord } from '@/lib/public-vocabulary';
import type { Vocabulary } from '@/lib/types';
import styles from './word-profile.module.css';

export function WordProfileBody({
  children,
  aside,
}: {
  children: ReactNode;
  aside: ReactNode;
}) {
  return (
    <Layout className={styles.profileGrid}>
      <Layout className={styles.details}>{children}</Layout>
      {aside}
    </Layout>
  );
}

function WordDetailSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <PaperPanel as="section" labelledBy={id} className={styles.detailSheet}>
      <Heading id={id}>{title}</Heading>
      {children}
    </PaperPanel>
  );
}

type DetailWord = Pick<
  Vocabulary,
  | 'example_en'
  | 'example_vi'
  | 'collocation'
  | 'source_title'
  | 'source_license'
>;

export function WordDetails({
  word,
  sourceLink,
  idPrefix = 'word',
  note,
  extraExample,
}: {
  word: DetailWord;
  sourceLink: string | null;
  idPrefix?: string;
  note?: string;
  extraExample?: PublicWord['extraExample'];
}) {
  const hasSource = sourceLink || word.source_title || word.source_license;
  const licenseHref =
    word.source_license === 'CC BY-SA 4.0'
      ? 'https://creativecommons.org/licenses/by-sa/4.0/'
      : undefined;
  if (
    !note &&
    !extraExample &&
    !word.example_en &&
    !word.example_vi &&
    !word.collocation &&
    !hasSource
  )
    return null;

  return (
    <Layout className={styles.details}>
      {note && (
        <WordDetailSection id={`${idPrefix}-usage`} title="Cách dùng">
          <Text as="p">{note}</Text>
        </WordDetailSection>
      )}
      {(word.example_en || word.example_vi || extraExample) && (
        <WordDetailSection id={`${idPrefix}-example`} title="Ví dụ">
          {word.example_en && (
            <Text as="p" lang={locales.english} className={styles.example}>
              {word.example_en}
            </Text>
          )}
          {word.example_vi && (
            <Text as="p" className={styles.translation}>
              {word.example_vi}
            </Text>
          )}
          {extraExample && extraExample.example !== word.example_en && (
            <Layout className={styles.anotherExample}>
              <Text as="p" lang={locales.english} className={styles.example}>
                {extraExample.example}
              </Text>
              <Text as="p" className={styles.translation}>
                {extraExample.translation}
              </Text>
            </Layout>
          )}
        </WordDetailSection>
      )}
      {(word.collocation || extraExample?.phrase) && (
        <WordDetailSection
          id={`${idPrefix}-collocation`}
          title="Cụm từ thường gặp"
        >
          {word.collocation && (
            <Text as="p" lang={locales.english} className={styles.collocation}>
              {word.collocation}
            </Text>
          )}
          {extraExample && extraExample.phrase !== word.collocation && (
            <Text as="p" lang={locales.english} className={styles.collocation}>
              {extraExample.phrase}
            </Text>
          )}
        </WordDetailSection>
      )}
      {hasSource && (
        <WordDetailSection id={`${idPrefix}-source`} title="Nguồn">
          {sourceLink ? (
            <ExternalLink href={sourceLink} className={styles.source}>
              {word.source_title || 'Xem nguồn'}
              <ArrowUpRight size={15} aria-hidden="true" />
            </ExternalLink>
          ) : (
            word.source_title && <Text as="p">{word.source_title}</Text>
          )}
          {word.source_license &&
            (licenseHref ? (
              <ExternalLink href={licenseHref} className={styles.source}>
                {word.source_license}
              </ExternalLink>
            ) : (
              <Text as="p" className={styles.translation}>
                {word.source_license}
              </Text>
            ))}
        </WordDetailSection>
      )}
    </Layout>
  );
}
