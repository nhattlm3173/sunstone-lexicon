import type { ReactNode } from 'react';
import { BackLink } from '@/components/back-link';
import { PaperHeading, PaperHero } from '@/components/paper';
import { Layout } from '@/components/ui/layout';
import { getTopicAppearance } from '@/lib/topic-appearance';
import styles from './topic-hero.module.css';

export function TopicHero({
  title,
  backHref,
  backLabel,
  children,
}: {
  title: string;
  backHref: string;
  backLabel: string;
  children?: ReactNode;
}) {
  const { tone, detail } = getTopicAppearance(title);
  return (
    <PaperHero labelledBy="topic-title" tone={tone} className={styles.hero}>
      <Layout className={styles.heroCopy}>
        <BackLink href={backHref} prefetch className={styles.back}>
          {backLabel}
        </BackLink>
        <PaperHeading as="h1" id="topic-title">
          {title}
        </PaperHeading>
        {children}
      </Layout>
      <Layout
        className={detail === 'perforated' ? styles.plane : styles.paperArt}
        aria-hidden="true"
      />
    </PaperHero>
  );
}
