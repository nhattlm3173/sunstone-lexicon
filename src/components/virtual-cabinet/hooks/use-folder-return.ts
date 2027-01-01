import { appRoutes } from '@/lib/app-config';
import { useEffect, useLayoutEffect, useState, type MouseEvent } from 'react';
import type { VirtualListPosition } from '@/components/virtual-list/use-virtual-list';

type FolderPosition = VirtualListPosition & {
  account: string;
  topicPath: string;
  pageTop: number;
};

// One client-side round trip only. Never write measurements or identity to disk.
let returning: FolderPosition | undefined;

export function useExpireFolderReturn(pathname: string) {
  useEffect(() => {
    if (
      returning &&
      pathname !== appRoutes.library &&
      pathname !== returning.topicPath
    )
      returning = undefined;
  }, [pathname]);
}

export function useFolderReturn(
  account: string | undefined,
  viewport: HTMLDivElement | null,
) {
  const [initial] = useState(() =>
    account && returning?.account === account ? returning : undefined,
  );

  useLayoutEffect(() => {
    if (!viewport || !account) return;
    returning = undefined;
    if (!initial) return;
    // The next route's scroll handler may run after our layout effect.
    const frame = requestAnimationFrame(() =>
      window.scrollTo(0, initial.pageTop),
    );
    return () => cancelAnimationFrame(frame);
  }, [account, initial, viewport]);

  function remember(
    event: MouseEvent<HTMLDivElement>,
    loadedCount: number,
    takeSnapshot: () => VirtualListPosition['measurements'],
  ) {
    if (
      !account ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link =
      event.target instanceof Element &&
      event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link || !link.pathname.startsWith(`${appRoutes.learn}/`)) return;
    returning = {
      account,
      topicPath: link.pathname,
      pageTop: window.scrollY,
      offset: event.currentTarget.scrollTop,
      loadedCount,
      measurements: takeSnapshot(),
    };
  }

  return { initial, remember };
}
