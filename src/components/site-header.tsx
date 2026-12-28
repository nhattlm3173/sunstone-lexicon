import { AppLink as Link } from "@/components/app-link";
import { BrandMark } from "@/components/brand-mark";
import { SignOutForm } from "@/components/sign-out-form";

type Section = "home" | "library" | "review";

export function SiteHeader({ email, current }: { email?: string; current: Section }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <BrandMark />
          <span>Từ vựng TOEIC</span>
        </div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <Link href="/" aria-current={current === "home" ? "page" : undefined}>Tổng quan</Link>
          <Link href="/library" aria-current={current === "library" ? "page" : undefined}>Bộ từ</Link>
          <Link href="/review" aria-current={current === "review" ? "page" : undefined}>Ôn tập</Link>
        </nav>
        <div className="header-account">
          {email && <span className="account-email" title={email}>{email}</span>}
          <SignOutForm />
        </div>
      </div>
    </header>
  );
}
