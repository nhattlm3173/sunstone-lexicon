"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { CabinetMessage } from "@/components/cabinet-message";
import { Layout, List, ListItem } from "@/components/ui/layout";
import type { CatalogPaging } from "@/lib/catalog-pagination";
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

export function CabinetEmpty({ children }: { children: ReactNode }) {
  return (
    <Layout className={styles.cabinet} data-variant="words" data-cabinet-empty="">
      <Layout className={`${styles.scroller} ${styles.emptyDrawer}`}>{children}</Layout>
    </Layout>
  );
}

type CabinetProps<T> = {
  items: readonly T[];
  getItemKey(item: T): string;
  renderItem(item: T, index: number): ReactNode;
  labelledBy: string;
  restorationKey?: string;
  columns?: 1 | 2;
  pageSize?: number;
  estimateRowHeight?: number;
  variant?: "folders" | "words";
  prerenderAll?: boolean;
  paging?: CatalogPaging;
};

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function VirtualCabinet<T>(props: CabinetProps<T>) {
  const hydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  if (!props.prerenderAll || hydrated) return <InteractiveCabinet {...props} />;
  const { items, getItemKey, renderItem, labelledBy, columns = 1, variant = "words" } = props;
  return (
    <Layout className={styles.cabinet} data-variant={variant} data-columns={columns}>
      <Layout className={styles.scroller} role="region" aria-labelledby={labelledBy} tabIndex={0}>
        <List className={styles.staticList} role="list">
          {items.map((item, index) => <ListItem key={getItemKey(item)} className={styles.cell}>{renderItem(item, index)}</ListItem>)}
        </List>
      </Layout>
    </Layout>
  );
}

function InteractiveCabinet<T>({
  items,
  getItemKey,
  renderItem,
  labelledBy,
  restorationKey,
  columns = 1,
  pageSize = 24,
  estimateRowHeight = 160,
  variant = "words",
  paging,
}: CabinetProps<T>) {
  const {
    scrollElement, setScrollElement, setEndElement, loadedCount, rows, totalHeight,
    measureRow, focusRow, releaseRow, rememberPosition,
  } = useVirtualCabinet({
    items, getItemKey, columns, pageSize, estimateRowHeight, restorationKey, paging,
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
                      aria-setsize={paging?.total ?? items.length}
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
        {paging?.retryPage && <CabinetMessage title="Chưa tải được thêm" hint="Các mục đã tải vẫn ở phía trên." retry={paging.retryPage} />}
        {(paging ? paging.hasMore : loadedCount < items.length) && <Layout className={styles.end} ref={setEndElement} aria-hidden="true" />}
      </Layout>
    </Layout>
  );
}
