'use client';

import { locales } from '@/lib/app-config';
import { useMemo, useState, type ReactNode } from 'react';

type SortValue = string | number | null;
export type DataTableColumn<T> = {
  id: string;
  label: string;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => SortValue;
};
const collator = new Intl.Collator(locales.vietnamese, {
  numeric: true,
  sensitivity: 'base',
});

export function useDataTable<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn<T>[],
  pageSize: number,
) {
  const [sorting, setSorting] = useState<{
    id: string;
    descending: boolean;
  } | null>(null);
  const [requestedPage, setRequestedPage] = useState(0);
  const safePageSize = Number.isFinite(pageSize)
    ? Math.max(1, Math.floor(pageSize))
    : 10;
  const sortedRows = useMemo(() => {
    const column = columns.find((item) => item.id === sorting?.id);
    if (!sorting || !column?.sortValue) return [...rows];
    const getSortValue = column.sortValue;
    return [...rows].sort((a, b) => {
      const first = getSortValue(a);
      const second = getSortValue(b);
      if (first === null) return second === null ? 0 : 1;
      if (second === null) return -1;
      const order =
        typeof first === 'number' && typeof second === 'number'
          ? first - second
          : collator.compare(String(first), String(second));
      return sorting.descending ? -order : order;
    });
  }, [rows, columns, sorting]);
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / safePageSize));
  const page = Math.min(requestedPage, pageCount - 1);
  const visibleRows = sortedRows.slice(
    page * safePageSize,
    (page + 1) * safePageSize,
  );
  function toggleSort(id: string) {
    setSorting((current) =>
      current?.id === id
        ? { id, descending: !current.descending }
        : { id, descending: false },
    );
    setRequestedPage(0);
  }
  return {
    sorting,
    page,
    pageCount,
    visibleRows,
    toggleSort,
    setRequestedPage,
  };
}
