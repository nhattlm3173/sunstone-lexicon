import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function ContentSection({
  id,
  title,
  meta,
  action,
  className,
  children,
}: {
  id: string;
  title: string;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Layout
      as="section"
      className={cn('content-section', className)}
      aria-labelledby={id}
    >
      <Layout as="header" className="content-section-heading">
        <Heading id={id}>{title}</Heading>
        {meta != null && <Text className="content-section-meta">{meta}</Text>}
        {action}
      </Layout>
      {children}
    </Layout>
  );
}
