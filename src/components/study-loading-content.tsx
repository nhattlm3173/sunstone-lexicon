'use client';

import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { cn } from '@/lib/utils';
import styles from './study-loading.module.css';

function LoadingBook() {
  const reducedMotion = useReducedMotion();

  return (
    <Text className={styles.book} aria-hidden="true">
      <Text className={styles.leftPage} />
      <Text className={styles.rightPage} />
      <m.span
        className={styles.movingPage}
        initial={{ rotateY: 0, opacity: 1 }}
        animate={
          reducedMotion
            ? undefined
            : { rotateY: [0, -165, -180], opacity: [1, 1, 0] }
        }
        transition={{
          duration: 1.1,
          repeat: Infinity,
          repeatDelay: 0.28,
          ease: 'easeInOut',
        }}
      />
    </Text>
  );
}

export function StudyLoadingContent({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <Layout
      className={cn(styles.indicator, className)}
      role="status"
      data-study-loader=""
    >
      <LoadingBook />
      <Text>{label}</Text>
    </Layout>
  );
}
