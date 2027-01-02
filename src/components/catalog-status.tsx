import { DataState } from '@/components/data-state';
import type { useSearchPage } from '@/components/hooks/use-search-page';
import { CabinetEmpty } from '@/components/virtual-cabinet';
import { Text } from '@/components/ui/typography';

export const noWordMatches = {
  title: 'Không tìm thấy từ phù hợp',
  hint: 'Thử một từ hoặc nghĩa khác.',
};

export function CatalogStatus({
  result,
  empty,
  inCabinet,
}: {
  result: ReturnType<typeof useSearchPage>;
  empty?: { title: string; hint: string };
  inCabinet?: boolean;
}) {
  if (result.loadingNext)
    return (
      <Text as="p" className="mt-3" role="status">
        Đang tải thêm…
      </Text>
    );
  if (result.loading)
    return (
      <Text as="p" className="sr-only" role="status">
        Đang tải danh sách…
      </Text>
    );
  if (result.entries.length) return null;

  const message = result.error ? (
    <DataState
      title="Chưa tải được danh sách"
      hint="Bạn thử tải lại sau vài giây nhé."
      retry={result.retry}
    />
  ) : (
    empty && <DataState kind={result.query ? 'search' : 'empty'} {...empty} />
  );
  return message && inCabinet ? (
    <CabinetEmpty>{message}</CabinetEmpty>
  ) : (
    message
  );
}
