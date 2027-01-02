import { locales, studyConfig } from '@/lib/app-config';
import type { Progress, Vocabulary } from '@/lib/types';
import { dayDuration, vietnamDateKey } from '@/lib/vietnam-date';
const longLabel = new Intl.DateTimeFormat(locales.vietnameseFormat, {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const weekday = new Intl.DateTimeFormat(locales.vietnameseFormat, {
  timeZone: 'UTC',
  weekday: 'short',
});
const shortDate = new Intl.DateTimeFormat(locales.vietnameseFormat, {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'numeric',
});

export function getReviewCalendar(
  words: Vocabulary[],
  progress: Progress[],
  now = new Date(),
) {
  const today = vietnamDateKey(now);
  // Use UTC only for arithmetic on the already resolved Vietnamese calendar dates.
  const firstDay = Date.parse(`${today}T00:00:00Z`);
  const days = Array.from(
    { length: studyConfig.reviewCalendarDays },
    (_, offset) => {
      const date = new Date(firstDay + offset * dayDuration);
      return {
        key: date.toISOString().slice(0, 10),
        date: shortDate.format(date),
        weekday: weekday.format(date),
        label: longLabel.format(date),
        count: 0,
      };
    },
  );
  const byDay = new Map(days.map((day) => [day.key, day]));
  const published = new Set(words.map((word) => word.id));
  let overdue = 0;

  for (const row of progress) {
    if (!published.has(row.word_id)) continue;
    const dueAt = new Date(row.due_at);
    if (!Number.isFinite(dueAt.getTime())) continue;
    const dueDay = vietnamDateKey(dueAt);
    if (dueDay < today) overdue++;
    const day = byDay.get(dueDay < today ? today : dueDay);
    if (day) day.count++;
  }

  return { days, overdue };
}
