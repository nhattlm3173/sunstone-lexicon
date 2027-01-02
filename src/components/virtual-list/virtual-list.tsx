'use client';

import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { LoadMoreError } from '@/components/data-state';
import { Layout, List, ListItem } from '@/components/ui/layout';
import type { CatalogPaging } from '@/lib/catalog-pagination';
import { cn } from '@/lib/utils';
import { useVirtualList, type VirtualListPosition } from './use-virtual-list';
import styles from './virtual-list.module.css';

type Props<T> = {
  items: readonly T[];
  getItemKey: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  estimateRowHeight: number;
  className?: string;
  cellClassName?: string;
  columns?: number;
  scroll?: 'container' | 'page';
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  retainedIndex?: number;
  paging?: CatalogPaging;
  pageSize?: number;
  radioOptions?: boolean;
  viewportRef?: (element: HTMLDivElement | null) => void;
  initialPosition?: VirtualListPosition;
  onViewportClick?: (
    event: MouseEvent<HTMLDivElement>,
    loadedCount: number,
    takeSnapshot: () => VirtualListPosition['measurements'],
  ) => void;
};

export function VirtualList<T>({
  items,
  getItemKey,
  renderItem,
  estimateRowHeight,
  className,
  cellClassName,
  columns: fixedColumns,
  scroll = 'page',
  label,
  labelledBy,
  describedBy,
  retainedIndex,
  paging,
  pageSize,
  radioOptions,
  viewportRef,
  initialPosition,
  onViewportClick,
}: Props<T>) {
  const inContainer = scroll === 'container';
  const {
    columns,
    rows,
    rowCount,
    loadedCount,
    hasMore,
    totalHeight,
    offset,
    setViewport,
    setList,
    setEnd,
    measureRow,
    takeSnapshot,
    focusRow,
    releaseRow,
  } = useVirtualList({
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
  });
  const listStyle = {
    height: totalHeight,
    '--virtual-list-columns': fixedColumns,
  } as CSSProperties;
  const cellClass = cn(styles.cell, cellClassName);

  return (
    <Layout
      ref={setViewport}
      className={className}
      role={inContainer && !radioOptions ? 'region' : undefined}
      aria-labelledby={inContainer && !radioOptions ? labelledBy : undefined}
      tabIndex={inContainer && !radioOptions ? 0 : undefined}
      onClickCapture={
        onViewportClick
          ? (event) => onViewportClick(event, loadedCount, takeSnapshot)
          : undefined
      }
    >
      <List
        ref={setList}
        className={styles.list}
        role={radioOptions ? 'presentation' : 'list'}
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        style={listStyle}
      >
        {rows.map((row) => {
          const start = row.index * columns;
          return (
            <ListItem
              key={row.key}
              ref={measureRow}
              className={styles.row}
              data-index={row.index}
              data-last={start + columns >= items.length || undefined}
              data-more={row.index + 1 < rowCount || undefined}
              role="presentation"
              style={{ top: row.start - offset }}
              onFocusCapture={() => focusRow(row.index)}
              onBlurCapture={releaseRow}
            >
              {items
                .slice(start, Math.min(start + columns, loadedCount))
                .map((item, column) => (
                  <Layout
                    key={getItemKey(item)}
                    className={cellClass}
                    role={radioOptions ? undefined : 'listitem'}
                    aria-posinset={
                      radioOptions ? undefined : start + column + 1
                    }
                    aria-setsize={
                      radioOptions ? undefined : (paging?.total ?? items.length)
                    }
                  >
                    {renderItem(item, start + column)}
                  </Layout>
                ))}
            </ListItem>
          );
        })}
      </List>
      {paging?.retryPage && <LoadMoreError retry={paging.retryPage} />}
      {hasMore && <Layout ref={setEnd} aria-hidden="true" className="h-px" />}
    </Layout>
  );
}
