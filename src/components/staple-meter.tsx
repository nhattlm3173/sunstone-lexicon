import { Progress } from '@/components/ui/progress';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import styles from './staple-meter.module.css';

export function StapleMeter({
  studied,
  count,
  label,
}: {
  studied: number;
  count: number;
  label: string;
}) {
  const total = Math.min(count, 10);
  const ratio = count > 0 ? Math.min(studied / count, 1) : 0;
  const active = Math.round(ratio * total);

  return (
    <Layout className={styles.meter}>
      <Progress
        aria-label={label}
        className="sr-only"
        value={Math.round(ratio * 100)}
      />
      <Layout className={styles.staples} aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <Text key={index} data-filled={index < active} />
        ))}
      </Layout>
    </Layout>
  );
}
