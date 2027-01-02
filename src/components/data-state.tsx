'use client';

import type { ReactNode } from 'react';
import { CircleAlert, Inbox, RotateCw, Search } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { BrandMark } from '@/components/brand-mark';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/ui/layout';
import { Heading, Text } from '@/components/ui/typography';
import styles from './data-state.module.css';

type DataStateProps = {
  title: string;
  hint?: string;
  kind?: 'empty' | 'search' | 'error';
  heading?: 'h1' | 'h2' | 'h3';
  retry?: () => void;
  retryLabel?: string;
  action?: ReactNode;
  titleId?: string;
};

const badges = { empty: Inbox, search: Search, error: CircleAlert };

export function DataState({
  title,
  hint,
  kind = 'empty',
  heading = 'h3',
  retry,
  retryLabel = 'Thử lại',
  action,
  titleId,
}: DataStateProps) {
  const reducedMotion = useReducedMotion();
  const state = retry ? 'error' : kind;
  const Badge = badges[state];
  return (
    <Layout
      className={styles.message}
      role={state === 'error' ? 'alert' : 'status'}
      data-state={state}
    >
      <m.div
        key={state}
        className={styles.art}
        aria-hidden="true"
        animate={
          reducedMotion
            ? undefined
            : { y: [0, -6, 0, -2, 0], rotate: [0, -5, 3, -1, 0] }
        }
        transition={{ duration: 0.8, ease: 'easeInOut' }}
      >
        <BrandMark compact />
        <Text className={styles.badge}>
          <Badge size={18} />
        </Text>
      </m.div>
      <Heading as={heading} id={titleId} className={styles.title}>
        {title}
      </Heading>
      {hint && (
        <Text as="p" className={styles.hint}>
          {hint}
        </Text>
      )}
      {retry ? (
        <Button
          type="button"
          variant="secondary"
          className={styles.retry}
          onClick={retry}
        >
          <RotateCw aria-hidden="true" /> {retryLabel}
        </Button>
      ) : (
        action && <Layout className={styles.action}>{action}</Layout>
      )}
    </Layout>
  );
}

export function LoadMoreError({ retry }: { retry: () => void }) {
  return (
    <DataState
      title="Chưa tải được thêm"
      hint="Các mục đã tải vẫn ở phía trên."
      retry={retry}
    />
  );
}
