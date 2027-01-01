'use client';

import { useEffect } from 'react';
import { recordSearchEvent } from '@/lib/search-measurement';

export function SearchLanding() {
  useEffect(() => {
    recordSearchEvent('landing');
  }, []);
  return null;
}
