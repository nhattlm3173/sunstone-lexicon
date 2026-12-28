import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="container not-found" id="main-content">
      <h1>Không tìm thấy trang</h1>
      <Link className="button button-secondary" href="/">
        <ArrowLeft size={17} aria-hidden="true" /> Về trang chủ
      </Link>
    </main>
  );
}
