import { locales } from '@/lib/app-config';
const topicStyles = {
  'văn phòng và lịch họp': { tone: 'lime', detail: 'fold' },
  'tuyển dụng và nhân sự': { tone: 'blue', detail: 'tabs' },
  'đơn hàng và vận chuyển': { tone: 'orange', detail: 'barcode' },
  'đi lại và du lịch': { tone: 'lilac', detail: 'perforated' },
  'tài chính và kế toán': { tone: 'mint', detail: 'receipt' },
} as const;

const fallbackTones = ['lilac', 'mint', 'blue', 'lime'] as const;

export function getTopicAppearance(name: string) {
  const key = name
    .trim()
    .toLocaleLowerCase(locales.vietnamese)
    .replace(/\s*&\s*/g, ' và ');
  if (Object.hasOwn(topicStyles, key))
    return topicStyles[key as keyof typeof topicStyles];

  const colorIndex = Array.from(key).reduce(
    (value, letter) =>
      (value * 31 + letter.charCodeAt(0)) % fallbackTones.length,
    0,
  );
  return { tone: fallbackTones[colorIndex], detail: 'standard' } as const;
}
