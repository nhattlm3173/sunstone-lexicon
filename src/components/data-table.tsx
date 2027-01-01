'use client';

import { Layout } from '@/components/ui/layout';
import { DataState } from '@/components/data-state';
import { Text } from '@/components/ui/typography';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useDataTable,
  type DataTableColumn,
} from '@/components/hooks/use-data-table';

export type { DataTableColumn } from '@/components/hooks/use-data-table';

type DataTableProps<T> = {
  rows: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T) => string;
  caption?: string;
  emptyMessage?: string;
  pageSize?: number;
  loading?: boolean;
};

// A small sortable table adapted from the BonVoye table pattern for future word lists.
export function DataTable<T>({
  rows,
  columns,
  getRowId,
  caption,
  emptyMessage = 'Chưa có dữ liệu.',
  pageSize = 10,
  loading = false,
}: DataTableProps<T>) {
  const {
    sorting,
    page,
    pageCount,
    visibleRows,
    toggleSort,
    setRequestedPage,
  } = useDataTable(rows, columns, pageSize);

  return (
    <Layout className="data-table">
      <Table>
        {caption && <TableCaption>{caption}</TableCaption>}
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column.id}
                aria-sort={
                  sorting?.id === column.id
                    ? sorting.descending
                      ? 'descending'
                      : 'ascending'
                    : undefined
                }
              >
                {column.sortValue ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="data-table-sort"
                    onClick={() => toggleSort(column.id)}
                  >
                    {column.label}
                    {sorting?.id === column.id ? (
                      sorting.descending ? (
                        <ArrowDown aria-hidden="true" />
                      ) : (
                        <ArrowUp aria-hidden="true" />
                      )
                    ) : (
                      <ArrowUpDown aria-hidden="true" />
                    )}
                  </Button>
                ) : (
                  column.label
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 3 }, (_, index) => (
              <TableRow key={index}>
                {columns.map((column) => (
                  <TableCell key={column.id}>
                    <Skeleton className="h-4 w-4/5" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : visibleRows.length ? (
            visibleRows.map((row) => (
              <TableRow key={getRowId(row)}>
                {columns.map((column) => (
                  <TableCell key={column.id}>{column.cell(row)}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={Math.max(1, columns.length)}
                className="whitespace-normal"
              >
                <DataState title={emptyMessage} />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {!loading && pageCount > 1 && (
        <Layout
          as="nav"
          className="data-table-pages"
          aria-label="Phân trang bảng dữ liệu"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setRequestedPage(page - 1)}
          >
            Trước
          </Button>
          <Text>
            Trang {page + 1} / {pageCount}
          </Text>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page + 1 >= pageCount}
            onClick={() => setRequestedPage(page + 1)}
          >
            Sau
          </Button>
        </Layout>
      )}
    </Layout>
  );
}
