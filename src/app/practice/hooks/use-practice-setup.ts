"use client";

import { useState } from "react";
import type { PracticeScope } from "../lib/get-practice-model";

export function usePracticeSetup(scopes: PracticeScope[], initialScope: string, initialCount: 5 | 10) {
  const [scope, setScope] = useState(initialScope);
  const [count, setCount] = useState(initialCount);
  const available = scopes.find(({ id }) => id === scope)?.count ?? 0;
  const actualCount = Math.min(count, available);
  const query = new URLSearchParams({ scope, count: String(count) });

  function selectScope(value: string) {
    if (scopes.some(({ id }) => id === value)) setScope(value);
  }

  function selectCount(value: string) {
    if (value === "5" || value === "10") setCount(value === "5" ? 5 : 10);
  }

  return { scope, count, actualCount, selectScope, selectCount, startHref: `/practice?${query}` };
}
