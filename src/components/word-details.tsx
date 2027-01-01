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

type DetailWord = Pick<Vocabulary, "example_en" | "example_vi" | "collocation" | "source_title" | "source_license">;

export function WordDetails({ word, sourceLink, idPrefix = "word", licenseHref }: {
  word: DetailWord; sourceLink: string | null; idPrefix?: string; licenseHref?: string;
}) {
  const hasSource = sourceLink || word.source_title || word.source_license;
  if (!word.example_en && !word.example_vi && !word.collocation && !hasSource) return null;

  return (
    <Layout className={styles.details}>
      {(word.example_en || word.example_vi) && <WordDetailSection id={`${idPrefix}-example`} title="Ví dụ">
        {word.example_en && <Text as="p" lang={locales.english} className={styles.example}>{word.example_en}</Text>}
        {word.example_vi && <Text as="p" className={styles.translation}>{word.example_vi}</Text>}
      </WordDetailSection>}
      {word.collocation && <WordDetailSection id={`${idPrefix}-collocation`} title="Cụm từ thường gặp">
        <Text as="p" lang={locales.english} className={styles.collocation}>{word.collocation}</Text>
      </WordDetailSection>}
      {hasSource && <WordDetailSection id={`${idPrefix}-source`} title="Nguồn">
        {sourceLink ? (
          <ExternalLink href={sourceLink} className={styles.source}>
            {word.source_title || "Xem nguồn"}<ArrowUpRight size={15} aria-hidden="true" />
          </ExternalLink>
        ) : word.source_title && <Text as="p">{word.source_title}</Text>}
        {word.source_license && (licenseHref
          ? <ExternalLink href={licenseHref} className={styles.source}>{word.source_license}</ExternalLink>
          : <Text as="p" className={styles.translation}>{word.source_license}</Text>)}
      </WordDetailSection>}
    </Layout>
  );
}
