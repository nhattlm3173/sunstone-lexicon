import { ArrowUpRight } from 'lucide-react';
import { AppLink } from '@/components/app-link';
import { locales } from '@/lib/app-config';
import { PaperPanel } from '@/components/paper';
import {
  PublicVocabularyPage,
  vocabularyBreadcrumb,
} from '@/components/public-vocabulary/public-vocabulary-page';
import { Layout, List, ListItem } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { WordDetails, WordProfileBody } from '@/components/word-details';
import { WordProfileHero } from '@/components/word-profile-hero';
import styles from '@/components/word-profile.module.css';
import {
  getPublicWord,
  publicTopicHref,
  publicWordHref,
  type PublicTopic,
  type PublicWord,
} from '@/lib/public-vocabulary';

export function PublicWordView({
  word,
  wordId,
  topic,
}: {
  word: PublicWord;
  wordId: string;
  topic: PublicTopic;
}) {
  const [first] = word.senses;
  const related = [...new Set([...(word.related ?? []), ...topic.words])]
    .filter((id) => id !== wordId)
    .slice(0, 4)
    .flatMap((id) => {
      const entry = getPublicWord(id);
      return entry
        ? [
            {
              id,
              href: publicWordHref(id),
              term: entry.term,
              meaning: entry.senses[0].meaning,
            },
          ]
        : [];
    });
  return (
    <PublicVocabularyPage
      trail={[
        vocabularyBreadcrumb,
        { label: topic.name, href: publicTopicHref(topic.id) },
        { label: word.term, href: publicWordHref(wordId) },
      ]}
      header={
        <Layout className={styles.main}>
          <WordProfileHero
            backHref={publicTopicHref(topic.id)}
            word={{
              term: word.term,
              topic_id: topic.id,
              topic: topic.name,
              ipa: word.ipa ?? null,
              part_of_speech: first.part,
              level: word.level ?? 'unrated',
              meaning_vi: first.meaning,
            }}
          />
        </Layout>
      }
    >
      <WordProfileBody
        aside={
          <PaperPanel
            as="aside"
            labelledBy="public-related-title"
            className={styles.progress}
          >
            <Heading id="public-related-title">Từ liên quan</Heading>
            <List className={styles.related}>
              {related.map(({ id, href, term, meaning }) => (
                <ListItem key={id}>
                  <AppLink href={href}>
                    <Text as="strong" lang={locales.english}>
                      {term}
                    </Text>
                    <ArrowUpRight size={16} aria-hidden="true" />
                    <Text className={styles.translation}>{meaning}</Text>
                  </AppLink>
                </ListItem>
              ))}
            </List>
          </PaperPanel>
        }
      >
        {word.senses.map((sense, index) => (
          <Layout key={sense.meaning} className={styles.details}>
            {word.senses.length > 1 && (
              <Heading>
                {sense.meaning} · {sense.part}
              </Heading>
            )}
            <WordDetails
              idPrefix={`public-sense-${index + 1}`}
              sourceLink={word.source?.href ?? null}
              note={index === 0 ? word.note : undefined}
              extraExample={index === 0 ? word.extraExample : undefined}
              word={{
                example_en: sense.example,
                example_vi: sense.translation,
                collocation: sense.phrase,
                source_title: word.source?.title ?? null,
                source_license: word.source?.license ?? null,
              }}
            />
          </Layout>
        ))}
      </WordProfileBody>
    </PublicVocabularyPage>
  );
}
