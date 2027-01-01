import type { ReactNode } from 'react';
import {
  PaperHeading,
  PaperIcon,
  PaperPanel,
  type PaperTone,
} from '@/components/paper';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { cn } from '@/lib/utils';
import styles from './review-overview.module.css';

type Props = {
  id: string;
  title: string;
  tone?: PaperTone;
  className?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
};

export function ReviewPanel({
  id,
  title,
  tone,
  className,
  description,
  icon,
  action,
  children,
}: Props) {
  return (
    <PaperPanel
      as="section"
      labelledBy={id}
      tone={tone}
      className={cn(styles.panel, className)}
    >
      <Layout className={styles.panelHeading}>
        <Layout>
          {icon && <PaperIcon className={styles.icon}>{icon}</PaperIcon>}
          <PaperHeading as="h2" id={id}>
            {title}
          </PaperHeading>
          {description && <Text as="p">{description}</Text>}
        </Layout>
        {action}
      </Layout>
      {children}
    </PaperPanel>
  );
}
