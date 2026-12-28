"use client";

import Link, { type LinkProps } from "next/link";
import type { ComponentProps } from "react";
import { useNavigationActions } from "@/components/navigation-loading-provider";

export function AppLink({ children, onNavigate, href, ...props }: ComponentProps<typeof Link>) {
  const { start } = useNavigationActions();
  const handleNavigate: NonNullable<LinkProps["onNavigate"]> = (event) => {
    onNavigate?.(event);
    if (typeof href === "string") {
      const target = new URL(href, window.location.href);
      if (target.pathname === window.location.pathname && target.search === window.location.search) return;
    }
    start();
  };
  return <Link {...props} href={href} onNavigate={handleNavigate}>{children}</Link>;
}
