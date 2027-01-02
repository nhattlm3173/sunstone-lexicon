'use client';

import { animate } from 'motion/mini';
import { useLayoutEffect, useRef, useState } from 'react';
import { useNavigationLoading } from '@/components/navigation-loading-context';

export function useTopicFiling() {
  const drawerRef = useRef<HTMLDivElement>(null);
  const pending = useNavigationLoading();
  // PageReady clears pending navigation when the destination mounts.
  const [fromDesk] = useState(
    () => pending?.presentation === 'overlay' && pending.filingTopics,
  );

  useLayoutEffect(() => {
    const drawer = drawerRef.current;
    if (!fromDesk || !drawer) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;
    const viewport = drawer.querySelector<HTMLElement>(
      "[data-variant='folders'] [role='region']",
    );
    if (!viewport) return;

    const folders = [
      ...viewport.querySelectorAll<HTMLElement>('[data-topic-file]'),
    ];
    if (!folders.length) return;
    const width = window.innerWidth;
    // Reserve the native scrollbar's space while the scroller lets the folders fly out.
    const gutter =
      viewport.offsetWidth - viewport.clientWidth - 2 * viewport.clientLeft;
    viewport.style.setProperty('--filing-gutter', `${gutter}px`);
    drawer.dataset.filing = 'true';

    const animations = folders.map((folder, index) => {
      const side = index % 2 ? 1 : -1;
      const x = (width + 100) * side;
      const angle = side * 13;
      const start = `translate(${x}px, -120px) scale(.72) rotate(${angle}deg)`;
      folder.style.transform = start;
      return animate(
        folder,
        {
          transform: [
            start,
            `translate(${side * 12}px, -22px) scale(.96) rotate(${side * 2}deg)`,
            'translate(0px, 0px) scale(1) rotate(0deg)',
          ],
        },
        {
          autoplay: false,
          delay: index * 0.065,
          duration: 0.62,
          times: [0, 0.72, 1],
          ease: [
            [0.15, 0.7, 0.34, 1],
            [0.22, 0.82, 0.33, 1],
          ],
        },
      );
    });

    // Start at the viewport edges once the destination has finished laying out its rows.
    const frame = requestAnimationFrame(() =>
      animations.forEach((animation) => animation.play()),
    );
    const events = new AbortController();
    const { signal } = events;

    const reset = () => {
      if (signal.aborted) return;
      events.abort();
      cancelAnimationFrame(frame);
      animations.forEach((animation) => animation.cancel());
      delete drawer.dataset.filing;
      viewport.style.removeProperty('--filing-gutter');
      folders.forEach((folder) => folder.style.removeProperty('transform'));
    };

    void Promise.all(animations).then(reset);
    viewport.addEventListener(
      'wheel',
      (event) => {
        reset();
        // The browser chose the page as its scroll target before we restored the drawer.
        if (!event.cancelable || event.ctrlKey || !event.deltaY) return;
        event.preventDefault();
        const unit =
          event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? viewport.clientHeight
            : event.deltaMode === WheelEvent.DOM_DELTA_LINE
              ? parseFloat(getComputedStyle(viewport).lineHeight)
              : 1;
        viewport.scrollBy(0, event.deltaY * unit);
      },
      { signal, passive: false },
    );
    viewport.addEventListener('touchstart', reset, { signal, passive: true });
    viewport.addEventListener('focusin', reset, { signal });
    window.addEventListener('resize', reset, { signal });
    reducedMotion.addEventListener('change', reset, { signal });
    return reset;
  }, [fromDesk]);

  return drawerRef;
}
