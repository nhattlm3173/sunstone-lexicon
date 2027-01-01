import { defaultRangeExtractor, useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useEffectEvent, useState, type FocusEvent, type MouseEvent } from "react";
import type { CatalogPaging } from "@/lib/catalog-pagination";
import { useFolderReturn } from "./use-folder-return";

const initialViewport = { width: 360, height: 520 };

export function useVirtualCabinet<T>({ items, getItemKey, columns, pageSize, estimateRowHeight, restorationKey, paging }: {
  items: readonly T[];
  getItemKey(item: T): string;
  columns: number;
  pageSize: number;
  estimateRowHeight: number;
  restorationKey?: string;
  paging?: CatalogPaging;
}) {
  // TanStack Virtual updates its instance without changing its identity.
  "use no memo";

  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);
  const [endElement, setEndElement] = useState<HTMLDivElement | null>(null);
  const { initial, remember } = useFolderReturn(restorationKey, scrollElement);
  const [loadedLimit, setLoadedLimit] = useState(initial?.loadedCount ?? pageSize);
  const [focusedRow, setFocusedRow] = useState<number | null>(null);
  const loadedCount = paging ? items.length : Math.min(items.length, loadedLimit);
  const hasMore = paging ? paging.hasMore : loadedCount < items.length;
  const loadMore = useEffectEvent(() => {
    if (paging) paging.loadMore();
    else setLoadedLimit((current) => Math.max(current, loadedCount + pageSize));
  });
  const rowCount = Math.ceil(loadedCount / columns);
  // eslint-disable-next-line react-hooks/incompatible-library -- Measured virtualizer state must stay outside compiler memoization.
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLLIElement, string>({
    count: rowCount,
    getScrollElement: () => scrollElement,
    initialOffset: initial?.offset ?? 0,
    initialMeasurementsCache: initial?.measurements,
    estimateSize: () => estimateRowHeight,
    getItemKey: (index) => getItemKey(items[index * columns]),
    initialRect: initialViewport,
    overscan: 3,
    rangeExtractor(range) {
      const rows = defaultRangeExtractor(range);
      // Keep a focused link mounted when scrolling it past the visible range.
      if (focusedRow === null || focusedRow >= rowCount || rows.includes(focusedRow)) return rows;
      return [...rows, focusedRow].sort((a, b) => a - b);
    },
  });

  useEffect(() => {
    if (!scrollElement || !endElement || !hasMore || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMore();
    }, { root: scrollElement, rootMargin: "0px 0px 160px" });
    observer.observe(endElement);
    return () => observer.disconnect();
  }, [endElement, hasMore, loadedCount, scrollElement]);

  function releaseRow(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocusedRow(null);
  }

  function rememberPosition(event: MouseEvent<HTMLDivElement>) {
    remember(event, loadedCount, virtualizer.takeSnapshot);
  }

  return {
    scrollElement,
    setScrollElement,
    setEndElement,
    loadedCount,
    rows: virtualizer.getVirtualItems(),
    totalHeight: virtualizer.getTotalSize(),
    measureRow: virtualizer.measureElement,
    focusRow: setFocusedRow,
    releaseRow,
    rememberPosition: restorationKey ? rememberPosition : undefined,
  };
}
