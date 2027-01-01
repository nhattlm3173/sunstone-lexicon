import { ContentSection } from "@/components/content-section";
import { TopicFolder } from "@/components/topic-cards";
import styles from "@/components/topic-cards.module.css";
import { List, ListItem } from "@/components/ui/layout";
import { listPublicFolders } from "@/lib/public-vocabulary";
import { cn } from "@/lib/utils";

export function DeskTopicFolders() {
  const topics = listPublicFolders();
  return (
    <ContentSection id="desk-topic-title" title="Học theo chủ đề" meta={`${topics.length} chủ đề`}>
      <List className={cn(styles.folders, styles.desk)} role="list">
        {topics.map((topic, index) => (
          <ListItem key={topic.id}><TopicFolder topic={topic} index={index} /></ListItem>
        ))}
      </List>
    </ContentSection>
  );
}
