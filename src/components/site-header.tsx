import Link from "next/link";
import { BookOpen, LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions";

type Section = "home" | "library" | "review";

export function SiteHeader({ email, current }: { email?: string; current: Section }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-monogram" aria-hidden="true"><BookOpen size={20} /></span>
          <span>Từ vựng TOEIC</span>
        </div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <Link href="/" aria-current={current === "home" ? "page" : undefined}>Tổng quan</Link>
          <Link href="/library" aria-current={current === "library" ? "page" : undefined}>Bộ từ</Link>
          <Link href="/review" aria-current={current === "review" ? "page" : undefined}>Ôn tập</Link>
        </nav>
        <div className="header-account">
          {email && <span className="account-email" title={email}>{email}</span>}
          <form action={signOutAction}>
            <button className="icon-button" aria-label="Đăng xuất" title="Đăng xuất">
              <LogOut size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
