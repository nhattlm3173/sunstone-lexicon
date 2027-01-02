import {
  PublicVocabularyPage,
  vocabularyBreadcrumb,
} from '@/components/public-vocabulary/public-vocabulary-page';
import { TopicPreviewSection } from '@/components/public-vocabulary/topic-preview-section';
import { PublicVocabularySearch } from '@/components/public-vocabulary/public-vocabulary-search';
import { BackLink } from '@/components/back-link';
import { PaperHeading } from '@/components/paper';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { appRoutes } from '@/lib/app-config';
import { publicMetadata } from '@/lib/seo';

const title = 'Từ vựng TOEIC mẫu';
const intro =
  'Chọn một hồ sơ hoặc tìm từ trong bộ mẫu. Mỗi từ có nghĩa tiếng Việt, cụm từ thường gặp và ví dụ song ngữ.';

export const metadata = publicMetadata(
  appRoutes.publicVocabulary,
  title,
  intro,
);

export default function VocabularyIndexPage() {
  return (
    <PublicVocabularyPage
      trail={[vocabularyBreadcrumb]}
      header={
        <Layout as="header">
          <BackLink href={appRoutes.home}>Trang chủ</BackLink>
          <PaperHeading as="h1" className="text-[clamp(2rem,6vw,4.1rem)]">
            {title}
          </PaperHeading>
          <Text as="p" className="mt-2 max-w-2xl">
            {intro}
          </Text>
        </Layout>
      }
    >
      <PublicVocabularySearch folders={<TopicPreviewSection />} />
    </PublicVocabularyPage>
  );
}
