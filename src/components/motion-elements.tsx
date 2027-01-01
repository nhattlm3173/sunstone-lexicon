'use client';

import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import type { ComponentProps } from 'react';
import { AppLink } from '@/components/app-link';

const AnimatedAppLink = m.create(AppLink);
const revealStart = { opacity: 0.86, y: 10 };
const revealEnd = { opacity: 1, y: 0 };

export function MotionMain(props: ComponentProps<typeof m.main>) {
  const reducedMotion = useReducedMotion();

  return (
    <m.main
      {...props}
      data-motion-entry=""
      initial={revealStart}
      animate={revealEnd}
      transition={{ duration: reducedMotion ? 0 : 0.28, ease: 'easeOut' }}
    />
  );
}

export function MotionListContent({
  index,
  ...props
}: ComponentProps<typeof m.div> & { index: number }) {
  const reducedMotion = useReducedMotion();

  return (
    <m.div
      {...props}
      data-motion-entry=""
      initial={revealStart}
      animate={reducedMotion ? revealEnd : undefined}
      whileInView={reducedMotion ? undefined : revealEnd}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reducedMotion ? 0 : 0.3,
        delay: reducedMotion ? 0 : Math.min(index, 4) * 0.045,
        ease: 'easeOut',
      }}
    />
  );
}

export function MotionLink(props: ComponentProps<typeof AnimatedAppLink>) {
  const reducedMotion = useReducedMotion();

  return (
    <AnimatedAppLink
      {...props}
      tabIndex={props.tabIndex ?? 0}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
    />
  );
}
