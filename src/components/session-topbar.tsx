import { AppLink as Link } from "@/components/app-link";
import { X } from "lucide-react";

export function SessionTopbar({ href, children }: { href: string; children?: React.ReactNode }) {
  return <div className="session-topbar">
    <Link className="session-exit" href={href} aria-label="Thoát phiên học">
      <X size={18} aria-hidden="true" /> <span>Thoát</span>
    </Link>
    {children}
  </div>;
}
