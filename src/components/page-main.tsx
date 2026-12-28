import type { ReactNode } from "react";

export function PageMain({ children, focused = false, className = "" }: { children: ReactNode; focused?: boolean; className?: string }) {
  return <main className={`${focused ? "focused-main" : "container page-main"} ${className}`.trim()} id="main-content">{children}</main>;
}
