import { animate } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';
import {
  useNavigationActions,
  useNavigationLoading,
} from '@/components/navigation-loading-context';
import { appRoutes } from '@/lib/app-config';

export function useDeskDeparture() {
  const router = useRouter();
  const { start } = useNavigationActions();
  const pending = useNavigationLoading();
  const reset = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    if (pending?.presentation !== 'overlay' || !pending.filingTopics)
      reset.current?.();
  }, [pending]);

  useLayoutEffect(() => () => reset.current?.(), []);

  return async function depart(event: { preventDefault(): void }) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const files = [
      ...document.querySelectorAll<HTMLElement>(
        '.guest-desk [data-topic-file]',
      ),
    ];
    if (!files.length) return;
    event.preventDefault();
    if (reset.current) return;

    const width = window.innerWidth;
    // On short screens the first row may start below the fold. Lift it into view before the exit.
    const liftToView = Math.max(
      0,
      files[0].getBoundingClientRect().top - window.innerHeight + 145,
    );
    const animations = files.map((file, index) => {
      const side = index % 2 ? 1 : -1;
      const x = side * (width + 100);
      const lift = liftToView + 65 + index * 38;
      return animate(
        file,
        {
          transform: [
            'translate(0px, 0px) rotate(0deg)',
            `translate(${side * 14}px, -${liftToView + 36 + index * 20}px) rotate(${side * 5}deg)`,
            `translate(${x}px, -${lift}px) rotate(${side * 19}deg)`,
          ],
        },
        {
          duration: liftToView ? 0.56 : 0.44,
          delay: index * 0.035,
          times: [0, 0.38, 1],
          ease: ['easeOut', 'easeIn'],
        },
      );
    });

    function restore() {
      reset.current = null;
      animations.forEach((animation) => animation.stop());
      files.forEach((file) => file.style.removeProperty('transform'));
    }
    reset.current = restore;
    await Promise.all(animations);
    if (reset.current !== restore) return;
    start({ presentation: 'overlay', filingTopics: true });
    router.push(appRoutes.publicVocabulary);
  };
}
