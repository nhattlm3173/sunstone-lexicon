import {
  defaultRangeExtractor,
  useVirtualizer,
  useWindowVirtualizer,
  type Range,
  type VirtualItem,
} from '@tanstack/react-virtual';
import { useCallback, useLayoutEffect, useState, type FocusEvent } from 'react';
import { useListEnd } from '@/components/hooks/use-list-end';
import type { CatalogPaging } from '@/lib/catalog-pagination';

export type VirtualListPosition = {
  offset: number;
  loadedCount: number;
  measurements: VirtualItem<string>[];
};

function documentTop(element: HTMLElement) {
  let top = 0;
  for (
    let current: HTMLElement | null = element;
    current;
    current = current.offsetParent as HTMLElement | null
  ) {
    top += current.offsetTop;
  }
  return top;
}

export function useVirtualList<T>({
  items,
  getItemKey,
  estimateRowHeight,
  inContainer,
  fixedColumns,
  viewportRef,
  initialPosition,
  retainedIndex,
  paging,
  pageSize,
}: {
  items: readonly T[];
  getItemKey: (item: T) => string;
  estimateRowHeight: number;
  inContainer: boolean;
  fixedColumns?: number;
  viewportRef?: (element: HTMLDivElement | null) => void;
  initialPosition?: VirtualListPosition;
  retainedIndex?: number;
  paging?: CatalogPaging;
  pageSize?: number;
}) {
  // The virtualizer instances expose current measurements through stable references.
  'use no memo';

  const [viewport, setScrollElement] = useState<HTMLDivElement | null>(null);
  const [list, setList] = useState<HTMLUListElement | null>(null);
  const [measuredColumns, setMeasuredColumns] = useState(1);
  const [offset, setOffset] = useState(0);
  const [focusedRow, focusRow] = useState<number | null>(null);
  const [loadedLimit, setLoadedLimit] = useState(
    initialPosition?.loadedCount ?? pageSize,
  );
  const loadedCount = paging
    ? items.length
    : Math.min(items.length, loadedLimit ?? items.length);
  const hasMore = paging ? paging.hasMore : loadedCount < items.length;
  const columns = fixedColumns ?? measuredColumns;
  const rowCount = Math.ceil(loadedCount / columns);

  const setViewport = useCallback(
    (element: HTMLDivElement | null) => {
      setScrollElement(element);
      viewportRef?.(element);
    },
    [viewportRef],
  );

  useLayoutEffect(() => {
    if (!list) return;
    function measure(element: HTMLUListElement) {
      if (fixedColumns === undefined) {
        const count = Number(
          getComputedStyle(element).getPropertyValue('--virtual-list-columns'),
        );
        setMeasuredColumns(count || 1);
      }
      setOffset(inContainer ? element.offsetTop : documentTop(element));
    }
    measure(list);
    const observer = new ResizeObserver(() => measure(list));
    observer.observe(list);
    if (!inContainer) observer.observe(document.body);
    return () => observer.disconnect();
  }, [fixedColumns, inContainer, list]);

  const options = {
    count: rowCount,
    getItemKey: (index: number) =>
      `${columns}:${getItemKey(items[index * columns])}`,
    estimateSize: () => estimateRowHeight,
    scrollMargin: offset,
    initialRect: { width: 360, height: 520 },
    overscan: 3,
    rangeExtractor(range: Range) {
      const rows = new Set(defaultRangeExtractor(range));
      if (focusedRow !== null && focusedRow < rowCount) rows.add(focusedRow);
      if (
        retainedIndex !== undefined &&
        retainedIndex >= 0 &&
        retainedIndex < loadedCount
      ) {
        rows.add(Math.floor(retainedIndex / columns));
      }
      return Array.from(rows).sort((a, b) => a - b);
    },
  };
  // eslint-disable-next-line react-hooks/incompatible-library -- Keep current query results and virtual measurements outside compiler memoization.
  const containerVirtualizer = useVirtualizer<
    HTMLDivElement,
    HTMLLIElement,
    string
  >({
    ...options,
    enabled: inContainer,
    getScrollElement: () => viewport,
    initialOffset: initialPosition?.offset,
    initialMeasurementsCache: initialPosition?.measurements,
  });
  // Start with the server range and let the virtualizer read the actual scroll when it attaches.
  const pageVirtualizer = useWindowVirtualizer<HTMLLIElement, string>({
    ...options,
    enabled: !inContainer,
    initialOffset: undefined,
  });
  const virtualizer = inContainer ? containerVirtualizer : pageVirtualizer;
  const setEnd = useListEnd(
    viewport,
    hasMore,
    () => {
      if (paging) paging.loadMore();
      else if (pageSize)
        setLoadedLimit((current) =>
          Math.max(current ?? 0, loadedCount + pageSize),
        );
    },
    loadedCount,
  );

  function releaseRow(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) focusRow(null);
  }

  return {
    columns,
    rowCount,
    loadedCount,
    hasMore,
    rows: virtualizer.getVirtualItems(),
    totalHeight: virtualizer.getTotalSize(),
    offset,
    setViewport,
    setList,
    setEnd,
    measureRow: virtualizer.measureElement,
    takeSnapshot: virtualizer.takeSnapshot,
    focusRow,
    releaseRow,
  };
}
