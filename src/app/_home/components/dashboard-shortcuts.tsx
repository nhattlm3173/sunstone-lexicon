import { appRoutes, locales, studyConfig } from '@/lib/app-config';
import { Text } from '@/components/ui/typography';
import { Layout } from '@/components/ui/layout';
import { ArrowRight, BookOpen, RotateCcw, Zap } from 'lucide-react';
import { PaperLink } from '@/components/paper';

const roundCounts = new Intl.ListFormat(locales.vietnameseFormat, {
  type: 'disjunction',
}).format(studyConfig.practiceRoundCounts.map(String));

const shortcuts = [
  {
    href: appRoutes.practice,
    title: 'Luyện nhanh',
    description: `Trắc nghiệm ${roundCounts} từ`,
    tone: 'lilac',
    Icon: Zap,
  },
  {
    href: appRoutes.review,
    title: 'Ôn tập',
    description: 'Xem lịch ôn và các từ hay nhầm',
    tone: 'apricot',
    Icon: RotateCcw,
  },
  {
    href: appRoutes.library,
    title: 'Tra cứu từ',
    description: 'Tìm theo tiếng Anh hoặc nghĩa tiếng Việt',
    tone: 'lime',
    Icon: BookOpen,
  },
] as const;

function DashboardShortcut({
  href,
  title,
  description,
  tone,
  Icon,
}: (typeof shortcuts)[number]) {
  return (
    <PaperLink href={href} tone={tone} className="desk-shortcut">
      <Icon size={21} aria-hidden="true" />
      <Text>
        <Text as="strong">{title}</Text>
        <Text as="small">{description}</Text>
      </Text>
      <ArrowRight size={17} aria-hidden="true" />
    </PaperLink>
  );
}

export function DashboardShortcuts() {
  return (
    <Layout as="section" className="desk-shortcuts" aria-label="Luyện và ôn từ">
      {shortcuts.map((shortcut) => (
        <DashboardShortcut key={shortcut.href} {...shortcut} />
      ))}
    </Layout>
  );
}
