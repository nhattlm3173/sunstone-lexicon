import { Zap } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { DataState } from '@/components/data-state';
import { PaperHeading, PaperPanel } from '@/components/paper';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Text } from '@/components/ui/typography';
import { studyConfig, type PracticeRoundCount } from '@/lib/app-config';
import styles from './practice-view.module.css';

export function PracticeRoundOptions({
  scopeName,
  count,
  actualCount,
  startHref,
  onSelect,
}: {
  scopeName: string;
  count: PracticeRoundCount;
  actualCount: number;
  startHref: string;
  onSelect: (value: string) => void;
}) {
  const summary =
    actualCount < count
      ? `Nhóm này có ${actualCount} từ để luyện.`
      : `Lượt này có ${actualCount} câu.`;

  return (
    <PaperPanel
      as="section"
      labelledBy="practice-count-title"
      tone="lilac"
      className={styles.roundPanel}
    >
      <PaperHeading id="practice-count-title">Số câu</PaperHeading>
      <RadioGroup
        className={styles.counts}
        value={String(count)}
        onValueChange={onSelect}
        aria-labelledby="practice-count-title"
        orientation="horizontal"
      >
        {studyConfig.practiceRoundCounts.map((value) => {
          const id = `practice-count-${value}`;
          return (
            <Label key={id} htmlFor={id} className={styles.count}>
              <RadioGroupItem id={id} value={String(value)} /> {value} câu
            </Label>
          );
        })}
      </RadioGroup>
      {actualCount === 0 ? (
        <DataState
          title="Nhóm này chưa có từ để luyện"
          hint={`Hãy chọn một nhóm khác thay cho “${scopeName}”.`}
        />
      ) : (
        <Text as="p" aria-live="polite">
          <Text as="strong">{scopeName}</Text> · {summary}
        </Text>
      )}
      {actualCount > 0 && (
        <ActionLink
          href={startHref}
          prefetch={false}
          className={styles.startButton}
        >
          <Zap aria-hidden="true" /> Bắt đầu luyện
        </ActionLink>
      )}
    </PaperPanel>
  );
}
