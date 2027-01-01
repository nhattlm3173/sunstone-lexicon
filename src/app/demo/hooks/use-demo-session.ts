'use client';

import { useState } from 'react';
import { createQuizSeed } from '@/lib/quiz-shuffle';

type DemoMode = 'learn' | 'review';

export function useDemoSession() {
  const [{ mode, shuffleSeed }, setSession] = useState<{
    mode: DemoMode;
    shuffleSeed: number;
  }>({ mode: 'learn', shuffleSeed: 0 });
  function changeMode(value: string) {
    if (value === 'learn' || value === 'review')
      setSession({ mode: value, shuffleSeed: createQuizSeed() });
  }
  return { mode, shuffleSeed, changeMode };
}
