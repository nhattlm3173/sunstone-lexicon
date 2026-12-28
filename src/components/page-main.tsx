import type { ReactNode } from "react";
import { PageReady } from "@/components/page-ready";

export function PageMain({ children, focused = false, className = "" }: { children: ReactNode; focused?: boolean; className?: string }) {
  return <main className={`${focused ? "focused-main" : "container page-main"} ${className}`.trim()} id="main-content"><PageReady navigationKey={focused ? "/demo" : "not-found"} />{children}</main>;
}
