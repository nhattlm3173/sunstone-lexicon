import { NotFoundView } from "./_not-found/components/not-found-view";
import { privateMetadata } from "@/lib/seo";

export const metadata = privateMetadata("Không tìm thấy trang");

export default function NotFound() {
  return <NotFoundView />;
}
