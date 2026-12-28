import { AppLink as Link } from "@/components/app-link";
import { ArrowLeft } from "lucide-react";
import { PageMain } from "@/components/page-main";

export function NotFoundView() {
  return <PageMain className="not-found"><h1>Không tìm thấy trang</h1><Link className="button button-secondary" href="/"><ArrowLeft size={17} aria-hidden="true" /> Về trang chủ</Link></PageMain>;
}
