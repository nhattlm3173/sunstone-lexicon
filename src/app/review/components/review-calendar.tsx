import type { CSSProperties } from 'react';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { VirtualList } from '@/components/virtual-list/virtual-list';
import { studyConfig } from '@/lib/app-config';
import type { getReviewCalendar } from '../lib/get-review-calendar';
import styles from './review-overview.module.css';

type Calendar = ReturnType<typeof getReviewCalendar>;
const maxStaples = 5;
export const reviewCalendarStyle = {
  '--review-calendar-days': studyConfig.reviewCalendarDays,
} as CSSProperties;

export function ReviewCalendar({ days, overdue }: Calendar) {
  const peak = Math.max(maxStaples, ...days.map((day) => day.count));

  return (
    <Layout className={styles.calendar} style={reviewCalendarStyle}>
      <VirtualList
        className={styles.days}
        label={`Số từ đến hạn trong ${studyConfig.reviewCalendarDays} ngày tới`}
        describedBy="review-calendar-note"
        items={days}
        getItemKey={({ key }) => key}
        estimateRowHeight={95}
        renderItem={(day, index) => (
          <ReviewDay
            day={day}
            today={index === 0}
            staples={Math.ceil((day.count / peak) * maxStaples)}
          />
        )}
      />
      <Text as="p" id="review-calendar-note" className={styles.calendarNote}>
        Số từ dự kiến đến hạn theo giờ Việt Nam.
        {overdue > 0 && ` Hôm nay gồm ${overdue} từ quá hạn từ ngày trước.`}
      </Text>
    </Layout>
  );
}

function ReviewDay({
  day,
  today,
  staples,
}: {
  day: Calendar['days'][number];
  today: boolean;
  staples: number;
}) {
  return (
    <Layout
      className={styles.day}
      data-today={today || undefined}
      data-due={day.count > 0 || undefined}
      aria-current={today ? 'date' : undefined}
    >
      <Text aria-hidden="true" className={styles.dayCount}>
        {day.count}
      </Text>
      <Text aria-hidden="true" className={styles.staples}>
        {Array.from({ length: staples }, (_, index) => (
          <Text key={index} className={styles.staple} />
        ))}
      </Text>
      <Text as="time" dateTime={day.key} className={styles.dayLabel}>
        <Text className="sr-only">
          {today ? 'Hôm nay, ' : ''}
          {day.label}, {day.count} từ cần ôn
        </Text>
        <Text as="strong" aria-hidden="true">
          {day.date}
        </Text>
        <Text aria-hidden="true">{today ? 'Nay' : day.weekday}</Text>
      </Text>
    </Layout>
  );
}
