import { CabinetMessage } from "@/components/cabinet-message";
import { CabinetEmpty } from "@/components/virtual-cabinet";
import { Text } from "@/components/ui/typography";

export function CatalogStatus({ result }: {
  result: { loading: boolean; loadingNext: boolean; error?: Error; retry: () => void; retryPage?: () => void };
}) {
  if (result.error && !result.retryPage) return (
    <CabinetEmpty>
      <CabinetMessage title="Chưa tải được danh sách" hint="Bạn thử tải lại sau vài giây nhé." retry={result.retry} />
    </CabinetEmpty>
  );
  if (result.loadingNext) return <Text as="p" className="mt-3" role="status">Đang tải thêm…</Text>;
  if (result.loading) return <Text as="p" className="sr-only" role="status">Đang tải danh sách…</Text>;
  return null;
}
