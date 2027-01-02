import { ContentSection } from '@/components/content-section';
import { PaperPanel } from '@/components/paper';
import { BrandMark } from '@/components/brand-mark';
import { PaperStapler } from '@/components/paper-stapler';
import { StatList } from '@/components/stat-list';
import { Layout } from '@/components/ui/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Heading } from '@/components/ui/typography';
import styles from './dashboard-tickets.module.css';

export function DashboardSkeleton() {
  return (
    <>
      <Layout className="dashboard-hero-grid">
        <Layout className="paper-hero dashboard-main-hero">
          <Layout className="dashboard-hero-copy grid gap-3">
            <Skeleton className="h-[clamp(2rem,5vw,4rem)] w-11/12" />
            <Skeleton className="h-[clamp(2rem,5vw,4rem)] w-2/3" />
            <Skeleton className="my-1 h-5 w-4/5" />
            <Skeleton className="h-11 w-36 rounded-full" />
          </Layout>
          <Layout className="desk-papers desk-papers-with-mascot">
            <Layout className="desk-paper desk-paper-back" />
            <Layout className="desk-paper desk-paper-middle" />
            <Layout className="desk-paper desk-paper-front gap-2">
              <Skeleton className="h-2 w-2/3" />
              <Skeleton className="h-4 w-4/5" />
            </Layout>
            <BrandMark />
          </Layout>
        </Layout>
        <Layout className="paper-hero paper-hero-light dashboard-progress">
          <Heading>Từ đã học</Heading>
          <Skeleton className="col-start-1 h-11 w-3/4" />
          <Skeleton className="col-start-1 h-3 w-full" />
          <PaperStapler />
        </Layout>
      </Layout>
      <StatList
        className="dashboard-facts"
        items={[
          {
            label: 'Tỷ lệ trả lời đúng',
            value: <Skeleton className="mt-1 h-8 w-20" />,
          },
          { label: 'Chủ đề', value: <Skeleton className="mt-1 h-8 w-10" /> },
        ]}
      />
      <ContentSection id="desk-topics-loading" title="Mở ngăn học tiếp">
        <Layout className={styles.tickets}>
          {(['mint', 'apricot', 'lilac', 'blue', 'lime'] as const).map(
            (tone) => (
              <PaperPanel
                key={tone}
                tone={tone}
                as="section"
                className={styles.ticket}
              >
                <Layout className={styles.ticketBody}>
                  <Skeleton className="mb-2 h-4 w-2/5" />
                  <Skeleton className="h-8 w-3/5" />
                  <Skeleton className="h-4 w-4/5" />
                </Layout>
                <Layout className={styles.stub}>
                  <Skeleton className="h-4 w-1/2" />
                </Layout>
              </PaperPanel>
            ),
          )}
        </Layout>
      </ContentSection>
    </>
  );
}
