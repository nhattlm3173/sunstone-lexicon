'use client';

import { useState } from 'react';
import {
  appRoutes,
  parsePracticeRoundCount,
  type PracticeRoundCount,
} from '@/lib/app-config';
import type { PracticeScope } from '../lib/get-practice-model';

export function usePracticeSetup(
  initialScope: PracticeScope,
  initialCount: PracticeRoundCount,
) {
  const [selected, selectScope] = useState(initialScope);
  const [count, setCount] = useState(initialCount);
  const actualCount = Math.min(count, selected.count);
  const query = new URLSearchParams({
    scope: selected.id,
    count: String(count),
  });

  function selectCount(value: string) {
    const nextCount = parsePracticeRoundCount(value);
    if (nextCount !== undefined) setCount(nextCount);
  }

  return {
    scope: selected,
    count,
    actualCount,
    selectScope,
    selectCount,
    startHref: `${appRoutes.practice}?${query}`,
  };
}
