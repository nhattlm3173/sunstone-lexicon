"use client";

import { useEffect } from "react";
import { useNavigationActions } from "@/components/navigation-loading-provider";

export function PageReady({ navigationKey }: { navigationKey?: string }) {
  const { finish } = useNavigationActions();
  useEffect(() => { finish(); }, [finish, navigationKey]);
  return null;
}
