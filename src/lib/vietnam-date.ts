import { locales } from '@/lib/app-config';
export const dayDuration = 24 * 60 * 60 * 1000;

const localDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: locales.learnerTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function vietnamDateKey(date: Date) {
  const parts = Object.fromEntries(
    localDateFormatter
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}
