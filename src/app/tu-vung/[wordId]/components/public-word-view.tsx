import { ContentSection } from "@/components/content-section";
import { PaperPanel } from "@/components/paper";
import { PublicVocabularyPage, vocabularyBreadcrumb } from "@/components/public-vocabulary/public-vocabulary-page";
import { Layout } from "@/components/ui/layout";
import { Heading, Text } from "@/components/ui/typography";
import { VocabularyCabinet, type VocabularyTile } from "@/components/vocabulary-cabinet";
import { WordDetails } from "@/components/word-details";
import { WordProfileHero } from "@/components/word-profile-hero";
import styles from "@/components/word-profile.module.css";
import { getPublicWord, publicTopicHref, publicWordHref, type PublicTopic, type PublicWord } from "@/lib/public-vocabulary";

export function PublicWordView({ word, wordId, topic }: { word: PublicWord; wordId: string; topic: PublicTopic }) {
  const [first] = word.senses;
  const related: VocabularyTile[] = [...new Set([...(word.related ?? []), ...topic.words])]
    .filter((id) => id !== wordId).slice(0, 4).flatMap((id) => {
      const entry = getPublicWord(id);
      return entry ? [{ id, href: publicWordHref(id), term: entry.term, part: entry.senses[0].part, meaning: entry.senses[0].meaning }] : [];
    });
  return (
    <PublicVocabularyPage
      trail={[vocabularyBreadcrumb, { label: topic.name, href: publicTopicHref(topic.id) }, { label: word.term, href: publicWordHref(wordId) }]}
      header={<Layout className={styles.main}>
        <WordProfileHero publicEntry backHref={publicTopicHref(topic.id)} word={{
          term: word.term, topic_id: topic.id, topic: topic.name, ipa: word.ipa ?? null,
          part_of_speech: first.part, level: "unrated", meaning_vi: first.meaning,
        }} />
      </Layout>}
    >
      <ContentSection id="public-senses-title" title={word.senses.length > 1 ? "Các nghĩa và ví dụ" : "Cách dùng"}>
        <Layout className={styles.details}>
          {word.note && <PaperPanel className={styles.detailSheet}><Text as="p">{word.note}</Text></PaperPanel>}
          {word.senses.map((sense, index) => (
            <Layout key={sense.meaning} className={styles.details}>
              {word.senses.length > 1 && <Heading as="h3">{sense.meaning} · {sense.part}</Heading>}
              <WordDetails
                idPrefix={`public-sense-${index + 1}`}
                sourceLink={word.source?.href ?? null}
                licenseHref={word.source && "https://creativecommons.org/licenses/by-sa/4.0/"}
                word={{
                  example_en: sense.example, example_vi: sense.translation, collocation: sense.phrase,
                  source_title: word.source?.title ?? null, source_license: word.source?.license ?? null,
                }}
              />
            </Layout>
          ))}
        </Layout>
      </ContentSection>
      <ContentSection id="public-related-title" title="Từ liên quan">
        <VocabularyCabinet labelledBy="public-related-title" words={related} prerenderAll />
      </ContentSection>
    </PublicVocabularyPage>
  );
}
