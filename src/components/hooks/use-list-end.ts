import { useEffect, useEffectEvent, useState } from 'react';

export function useListEnd(
  root: HTMLDivElement | null,
  hasMore: boolean,
  loadMore: () => void,
  length: number,
) {
  const [end, setEnd] = useState<HTMLDivElement | null>(null);
  const requestMore = useEffectEvent(loadMore);
  useEffect(() => {
    if (
      !root ||
      !end ||
      !hasMore ||
      typeof IntersectionObserver === 'undefined'
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) requestMore();
      },
      { root, rootMargin: '0px 0px 160px' },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [root, end, hasMore, length]);
  return setEnd;
}
