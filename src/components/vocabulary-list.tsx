import { locales } from "@/lib/app-config";
import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/app-link";
import { PaperPanel, PaperTag } from "@/components/paper";
import { Item, ItemContent, ItemDescription } from "@/components/ui/item";
import { List, ListItem } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import type { Vocabulary } from "@/lib/types";
import { wordProfileHref } from "@/lib/vocabulary-path";
import styles from "./vocabulary-list.module.css";

type VocabularyListItem = Pick<Vocabulary, "id" | "headword_id" | "term" | "meaning_vi"> & {
  part_of_speech?: string;
  tag: string;
  highlightTag?: boolean;
};

export function VocabularyList({ words }: { words: VocabularyListItem[] }) {
  return (
    <PaperPanel className={styles.panel}>
      <List className={styles.list}>
        {words.map((word) => (
          <ListItem key={word.id}>
            <Item asChild className={styles.row}>
              <AppLink href={wordProfileHref(word)}>
                <ItemContent className={styles.word}>
                  <Text as="strong" lang={locales.english}>{word.term}</Text>
                  {word.part_of_speech && <Text lang={locales.english}>{word.part_of_speech}</Text>}
                  <ItemDescription className="line-clamp-none">{word.meaning_vi}</ItemDescription>
                </ItemContent>
                <PaperTag className={word.highlightTag ? styles.highlightedTag : undefined}>{word.tag}</PaperTag>
                <ArrowRight size={18} aria-hidden="true" />
              </AppLink>
            </Item>
          </ListItem>
        ))}
      </List>
    </PaperPanel>
  );
}
