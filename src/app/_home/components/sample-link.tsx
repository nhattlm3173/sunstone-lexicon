'use client';

import { Folders } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { appRoutes } from '@/lib/app-config';
import { useDeskDeparture } from '../hooks/use-desk-departure';

export function SampleLink() {
  const depart = useDeskDeparture();
  return (
    <ActionLink
      className="guest-vocabulary-link"
      variant="outline"
      href={appRoutes.publicVocabulary}
      onNavigate={(event) => void depart(event)}
    >
      <Folders aria-hidden="true" /> Xem từ vựng mẫu
    </ActionLink>
  );
}
