"use client";

import { useEffect } from "react";
import { useNavigationActions, type WorkspacePage } from "@/components/navigation-loading-context";

export function PageReady({ navigationKey, workspace }: { navigationKey?: string; workspace?: WorkspacePage }) {
  const { finish } = useNavigationActions();
  useEffect(() => { finish(workspace); }, [finish, navigationKey, workspace]);
  return null;
}
