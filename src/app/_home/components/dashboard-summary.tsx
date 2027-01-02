import { appRoutes, reviewHref } from '@/lib/app-config';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import { ArrowRight } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { PaperHeading, PaperHero } from '@/components/paper';
import { BrandMark } from '@/components/brand-mark';
import { PaperStapler } from '@/components/paper-stapler';
import { StatList } from '@/components/stat-list';
import { StapleMeter } from '@/components/staple-meter';
import type { getHomeStats } from '../lib/get-home-stats';
import { DeskPapers } from './desk-papers';

type HomeStats = ReturnType<typeof getHomeStats>;

function NextStudy({
  dueCount,
  featuredWord,
  supportingWord,
}: Pick<HomeStats, 'dueCount' | 'featuredWord' | 'supportingWord'>) {
  return (
    <PaperHero
      className="dashboard-main-hero"
      labelledBy="dashboard-next-title"
    >
      <Layout className="dashboard-hero-copy">
        <PaperHeading id="dashboard-next-title">
          {dueCount
            ? `${dueCount} từ đang chờ trên bàn`
            : 'Tiếp tục học từ vựng'}
        </PaperHeading>
        <Text as="p">
          {dueCount
            ? 'Những từ này đã đến hạn ôn.'
            : 'Chọn bộ từ để học tiếp, hoặc làm một lượt luyện nhanh.'}
        </Text>
        <ActionLink
          className="button paper-action"
          href={dueCount ? reviewHref('scheduled') : appRoutes.library}
        >
          {dueCount ? 'Bắt đầu ôn' : 'Mở bộ từ'}{' '}
          <ArrowRight aria-hidden="true" />
        </ActionLink>
      </Layout>
      {featuredWord && (
        <DeskPapers word={featuredWord} supportingWord={supportingWord}>
          <BrandMark />
        </DeskPapers>
      )}
    </PaperHero>
  );
}

function LearningProgress({
  wordCount,
  learnedCount,
}: Pick<HomeStats, 'wordCount' | 'learnedCount'>) {
  return (
    <PaperHero
      tone="light"
      className="dashboard-progress"
      labelledBy="dashboard-progress-title"
    >
      <Heading id="dashboard-progress-title">Từ đã học</Heading>
      <Text as="strong">
        {learnedCount}
        <Text>/{wordCount}</Text>
      </Text>
      <StapleMeter
        studied={learnedCount}
        count={wordCount}
        label="Tỷ lệ từ đã học"
      />
      <PaperStapler />
    </PaperHero>
  );
}

export function DashboardSummary({
  wordCount,
  learnedCount,
  dueCount,
  accuracy,
  featuredWord,
  supportingWord,
  topicCount,
}: Omit<HomeStats, 'tickets'> & { topicCount: number }) {
  return (
    <>
      <Layout className="dashboard-hero-grid">
        <NextStudy
          dueCount={dueCount}
          featuredWord={featuredWord}
          supportingWord={supportingWord}
        />
        <LearningProgress wordCount={wordCount} learnedCount={learnedCount} />
      </Layout>
      <StatList
        className="dashboard-facts"
        label="Thống kê học tập"
        items={[
          { label: 'Tỷ lệ trả lời đúng', value: accuracy },
          { label: 'Chủ đề', value: topicCount },
        ]}
      />
    </>
  );
}
