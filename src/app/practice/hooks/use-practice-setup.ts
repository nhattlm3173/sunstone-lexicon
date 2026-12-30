"use client";

import { useState } from "react";
import { appRoutes, parsePracticeRoundCount, type PracticeRoundCount } from "@/lib/app-config";
import type { PracticeScope } from "../lib/get-practice-model";

export function usePracticeSetup(scopes: PracticeScope[], initialScope: string, initialCount: PracticeRoundCount) {
  const [scope, setScope] = useState(initialScope);
  const [count, setCount] = useState(initialCount);
  const available = scopes.find(({ id }) => id === scope)?.count ?? 0;
  const actualCount = Math.min(count, available);
  const query = new URLSearchParams({ scope, count: String(count) });

  function selectScope(value: string) {
    if (scopes.some(({ id }) => id === value)) setScope(value);
  }

  function selectCount(value: string) {
    const nextCount = parsePracticeRoundCount(value);
    if (nextCount !== undefined) setCount(nextCount);
  }

  return { scope, count, actualCount, selectScope, selectCount, startHref: `${appRoutes.practice}?${query}` };
}
