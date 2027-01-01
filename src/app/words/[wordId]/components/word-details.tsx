import { locales } from "@/lib/app-config";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { ExternalLink } from "@/components/external-link";
import { PaperPanel } from "@/components/paper";
import { Layout } from "@/components/ui/layout";
import { Heading, Text } from "@/components/ui/typography";
import type { Vocabulary } from "@/lib/types";
import styles from "./word-profile.module.css";

function WordDetailSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <PaperPanel as="section" labelledBy={id} className={styles.detailSheet}>
      <Heading id={id}>{title}</Heading>
      {children}
    </PaperPanel>
  );
}

export function WordDetails({ word, sourceLink }: { word: Vocabulary; sourceLink: string | null }) {
  const hasSource = sourceLink || word.source_title || word.source_license;
  if (!word.example_en && !word.example_vi && !word.collocation && !hasSource) return null;

  return (
    <Layout className={styles.details}>
      {(word.example_en || word.example_vi) && <WordDetailSection id="word-example" title="Ví dụ">
        {word.example_en && <Text as="p" lang={locales.english} className={styles.example}>{word.example_en}</Text>}
        {word.example_vi && <Text as="p" className={styles.translation}>{word.example_vi}</Text>}
      </WordDetailSection>}
      {word.collocation && <WordDetailSection id="word-collocation" title="Cụm từ thường gặp">
        <Text as="p" lang={locales.english} className={styles.collocation}>{word.collocation}</Text>
      </WordDetailSection>}
      {hasSource && <WordDetailSection id="word-source" title="Nguồn">
        {sourceLink ? (
          <ExternalLink href={sourceLink} className={styles.source}>
            {word.source_title || "Xem nguồn"}<ArrowUpRight size={15} aria-hidden="true" />
          </ExternalLink>
        ) : word.source_title && <Text as="p">{word.source_title}</Text>}
        {word.source_license && <Text as="p" className={styles.translation}>{word.source_license}</Text>}
      </WordDetailSection>}
    </Layout>
  );
}
