import { locales } from "@/lib/app-config";
import { ArrowRight } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { AppLink } from "@/components/app-link";
import { PaperPanel } from "@/components/paper";
import { Item, ItemContent, ItemDescription } from "@/components/ui/item";
import { Layout, List, ListItem } from "@/components/ui/layout";
import { Heading, Text } from "@/components/ui/typography";
import type { Vocabulary } from "@/lib/types";
import { wordProfileHref } from "@/lib/vocabulary-path";
import styles from "@/components/word-profile.module.css";

const parts = new Map([
  ["noun", "Danh từ"], ["verb", "Động từ"], ["adjective", "Tính từ"], ["adverb", "Trạng từ"],
  ["pronoun", "Đại từ"], ["preposition", "Giới từ"], ["conjunction", "Liên từ"], ["interjection", "Thán từ"],
  ["determiner", "Từ hạn định"], ["phrasal verb", "Cụm động từ"], ["phrase", "Cụm từ"], ["idiom", "Thành ngữ"],
]);

export function WordSenses({ active, senses }: { active: Vocabulary; senses: readonly Vocabulary[] }) {
  const groups = new Map<string, Vocabulary[]>();
  for (const sense of senses) {
    const part = sense.part_of_speech.trim().toLowerCase();
    const group = groups.get(part) ?? [];
    group.push(sense);
    groups.set(part, group);
  }
  return (
    <PaperPanel as="section" labelledBy="word-senses" className={styles.detailSheet}>
      <Layout className={styles.sensesHeading}>
        <Heading id="word-senses">Các nghĩa của từ</Heading>
        <ActionLink href={wordProfileHref(active, "quiz")} variant="outline">Luyện các nghĩa</ActionLink>
      </Layout>
      {[...groups].map(([part, entries]) => (
        <Layout key={part} className={styles.senseGroup}>
          <Heading as="h3">{parts.get(part) ?? part}</Heading>
          <List className={styles.senseList}>
            {entries.map((sense) => (
              <ListItem key={sense.id}>
                <Item asChild size="sm" variant={sense.id === active.id ? "muted" : "default"} className={styles.senseItem}>
                  <AppLink href={wordProfileHref(sense)} aria-current={sense.id === active.id ? "page" : undefined}>
                    <ItemContent>
                      <Text as="strong">{sense.meaning_vi}</Text>
                      {sense.example_en && <ItemDescription lang={locales.english}>{sense.example_en}</ItemDescription>}
                    </ItemContent>
                    <ArrowRight size={16} aria-hidden="true" />
                  </AppLink>
                </Item>
              </ListItem>
            ))}
          </List>
        </Layout>
      ))}
    </PaperPanel>
  );
}
