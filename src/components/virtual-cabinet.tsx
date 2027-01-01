'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { Layout, List, ListItem } from '@/components/ui/layout';
import { VirtualList } from '@/components/virtual-list/virtual-list';
import type { CatalogPaging } from '@/lib/catalog-pagination';
import { useCabinet } from './virtual-cabinet/hooks/use-cabinet';
import styles from './virtual-cabinet.module.css';

// Keep the drawer geometry while loading, without mounting a second virtualizer.
export function CabinetSkeleton({
  variant,
  children,
}: {
  variant: 'folders' | 'words';
  children: ReactNode;
}) {
  return (
    <Layout
      className={styles.cabinet}
      data-variant={variant}
      data-columns={variant === 'words' ? 2 : 1}
    >
      <Layout className={`${styles.scroller} ${styles.placeholder}`}>
        {children}
      </Layout>
    </Layout>
  );
}

export function CabinetEmpty({ children }: { children: ReactNode }) {
  return (
    <Layout
      className={styles.cabinet}
      data-variant="words"
      data-cabinet-empty=""
    >
      <Layout className={`${styles.scroller} ${styles.emptyDrawer}`}>
        {children}
      </Layout>
    </Layout>
  );
}

type CabinetProps<T> = {
  items: readonly T[];
  getItemKey: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  labelledBy: string;
  restorationKey?: string;
  columns?: 1 | 2;
  pageSize?: number;
  estimateRowHeight?: number;
  variant?: 'folders' | 'words';
  prerenderAll?: boolean;
  paging?: CatalogPaging;
};

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function VirtualCabinet<T>(props: CabinetProps<T>) {
  const hydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  if (!props.prerenderAll || hydrated) return <InteractiveCabinet {...props} />;
  const {
    items,
    getItemKey,
    renderItem,
    labelledBy,
    columns = 1,
    variant = 'words',
  } = props;
  return (
    <Layout
      className={styles.cabinet}
      data-variant={variant}
      data-columns={columns}
    >
      <Layout
        className={styles.scroller}
        role="region"
        aria-labelledby={labelledBy}
        tabIndex={0}
      >
        <List className={styles.staticList} role="list">
          {items.map((item, index) => (
            <ListItem key={getItemKey(item)} className={styles.cell}>
              {renderItem(item, index)}
            </ListItem>
          ))}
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
  variant = 'words',
  paging,
}: CabinetProps<T>) {
  const { setViewport, initial, remember } = useCabinet(
    variant,
    restorationKey,
  );

  return (
    <Layout
      className={styles.cabinet}
      data-variant={variant}
      data-columns={columns}
    >
      <VirtualList
        scroll="container"
        className={styles.scroller}
        cellClassName={styles.cell}
        items={items}
        getItemKey={getItemKey}
        renderItem={renderItem}
        labelledBy={labelledBy}
        columns={columns}
        estimateRowHeight={estimateRowHeight}
        paging={paging}
        pageSize={pageSize}
        viewportRef={setViewport}
        initialPosition={initial}
        onViewportClick={restorationKey ? remember : undefined}
      />
    </Layout>
  );
}
