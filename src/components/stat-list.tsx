import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import type { ReactNode } from 'react';

export function StatList({
  className,
  label,
  items,
}: {
  className?: string;
  label?: string;
  items: { label: ReactNode; value: ReactNode; className?: string }[];
}) {
  return (
    <Layout as="dl" className={className} aria-label={label}>
      {items.map((item, index) => (
        <Layout
          key={typeof item.label === 'string' ? item.label : index}
          className={item.className}
        >
          <Text as="dt">{item.label}</Text>
          <Text as="dd">{item.value}</Text>
        </Layout>
      ))}
    </Layout>
  );
}
