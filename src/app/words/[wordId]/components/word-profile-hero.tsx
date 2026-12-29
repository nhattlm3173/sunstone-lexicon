import { BackLink } from "@/components/back-link";
import { PaperHeading, PaperHero, PaperTag } from "@/components/paper";
import { Layout } from "@/components/ui/layout";
import { Heading, Text } from "@/components/ui/typography";
import { levelLabel, type Vocabulary } from "@/lib/types";
import styles from "./word-profile.module.css";

export function WordProfileHero({ word }: { word: Vocabulary }) {
  return (
    <PaperHero labelledBy="word-title" tone="mint" className={styles.receipt}>
      <Layout as="header" className={styles.receiptHeader}>
        <BackLink href={`/learn/${word.topic_id}`}>{word.topic}</BackLink>
        <PaperTag className={styles.receiptLevel}>{levelLabel[word.level]}</PaperTag>
      </Layout>
      <PaperHeading as="h1" id="word-title" lang="en" className={styles.term}>{word.term}</PaperHeading>
      <Text as="p" className={styles.pronunciation}>
        <Text lang="en">{word.part_of_speech}</Text>
        {word.ipa && <Text>{word.ipa}</Text>}
      </Text>
      <Layout as="section" aria-labelledby="word-meaning" className={styles.receiptMeaning}>
        <Heading id="word-meaning">Nghĩa tiếng Việt</Heading>
        <Text as="p" className={styles.meaning}>{word.meaning_vi}</Text>
      </Layout>
    </PaperHero>
  );
}
