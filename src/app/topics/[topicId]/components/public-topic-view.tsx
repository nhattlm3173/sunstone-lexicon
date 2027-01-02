import { ContentSection } from '@/components/content-section';
import { PaperPanel } from '@/components/paper';
import {
  PublicVocabularyPage,
  vocabularyBreadcrumb,
} from '@/components/public-vocabulary/public-vocabulary-page';
import { PublicVocabularySearch } from '@/components/public-vocabulary/public-vocabulary-search';
import styles from '@/components/public-vocabulary/public-vocabulary.module.css';
import { TopicHero } from '@/components/topic-hero';
import { Disclosure } from '@/components/ui/disclosure';
import { List, ListItem } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { appRoutes } from '@/lib/app-config';
import { publicTopicHref, type PublicTopic } from '@/lib/public-vocabulary';
import { getTopicAppearance } from '@/lib/topic-appearance';

export function PublicTopicView({ topic }: { topic: PublicTopic }) {
  const { tone } = getTopicAppearance(topic.name);
  return (
    <PublicVocabularyPage
      trail={[
        vocabularyBreadcrumb,
        { label: topic.name, href: publicTopicHref(topic.id) },
      ]}
      header={
        <TopicHero
          title={topic.name}
          backHref={appRoutes.publicVocabulary}
          backLabel="Tủ hồ sơ từ"
        >
          <Text as="p" className="mt-3 max-w-xl">
            {topic.intro}
          </Text>
        </TopicHero>
      }
    >
      <PublicVocabularySearch topicId={topic.id} />
      {topic.checks.length > 0 && (
        <ContentSection id="public-topic-check" title="Tự kiểm tra">
          <List className={styles.checks}>
            {topic.checks.map(({ id, question, answer }) => (
              <ListItem key={id}>
                <PaperPanel tone={tone}>
                  <Disclosure className={styles.check} label={question}>
                    <Text as="p">{answer}</Text>
                  </Disclosure>
                </PaperPanel>
              </ListItem>
            ))}
          </List>
        </ContentSection>
      )}
    </PublicVocabularyPage>
  );
}
