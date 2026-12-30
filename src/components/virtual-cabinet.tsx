"use client";

import type { ReactNode } from "react";
import { Layout, List, ListItem } from "@/components/ui/layout";
import { useCabinetPhysics } from "./virtual-cabinet/hooks/use-cabinet-physics";
import { useVirtualCabinet } from "./virtual-cabinet/hooks/use-virtual-cabinet";
import styles from "./virtual-cabinet.module.css";

// Keep the drawer geometry while loading, without mounting a second virtualizer.
export function CabinetSkeleton({ variant, children }: { variant: "folders" | "words"; children: ReactNode }) {
  return (
    <Layout className={styles.cabinet} data-variant={variant} data-columns={variant === "words" ? 2 : 1}>
      <Layout className={`${styles.scroller} ${styles.placeholder}`}>{children}</Layout>
    </Layout>
  );
}

export function VirtualCabinet<T>({
  items,
  getItemKey,
  renderItem,
  labelledBy,
  restorationKey,
  columns = 1,
  pageSize = 24,
  estimateRowHeight = 160,
  variant = "words",
}: {
  items: readonly T[];
  getItemKey(item: T): string;
  renderItem(item: T, index: number): ReactNode;
  labelledBy: string;
  restorationKey?: string;
  columns?: 1 | 2;
  pageSize?: number;
  estimateRowHeight?: number;
  variant?: "folders" | "words";
}) {
  const {
    scrollElement, setScrollElement, setEndElement, loadedCount, rows, totalHeight,
    measureRow, focusRow, releaseRow, rememberPosition,
  } = useVirtualCabinet({
    items, getItemKey, columns, pageSize, estimateRowHeight, restorationKey,
  });
  useCabinetPhysics(scrollElement, variant);

  return (
    <Layout className={styles.cabinet} data-variant={variant} data-columns={columns}>
      <Layout
        className={styles.scroller}
        ref={setScrollElement}
        role="region"
        aria-labelledby={labelledBy}
        tabIndex={0}
        onClickCapture={rememberPosition}
      >
        <List className={styles.list} role="list" style={{ height: totalHeight }}>
          {rows.map((row) => {
            const start = row.index * columns;
            const cells = items.slice(start, Math.min(start + columns, loadedCount));

            return (
              <ListItem
                key={row.key}
                ref={measureRow}
                className={styles.row}
                data-index={row.index}
                data-last={start + columns >= items.length || undefined}
                role="presentation"
                style={{ top: row.start }}
                onFocusCapture={() => focusRow(row.index)}
                onBlurCapture={releaseRow}
              >
                {cells.map((item, cellIndex) => {
                  const index = start + cellIndex;
                  return (
                    <Layout
                      key={getItemKey(item)}
                      className={styles.cell}
                      role="listitem"
                      aria-setsize={items.length}
                      aria-posinset={index + 1}
                    >
                      {renderItem(item, index)}
                    </Layout>
                  );
                })}
              </ListItem>
            );
          })}
        </List>
        {loadedCount < items.length && <Layout className={styles.end} ref={setEndElement} aria-hidden="true" />}
      </Layout>
    </Layout>
  );
}
