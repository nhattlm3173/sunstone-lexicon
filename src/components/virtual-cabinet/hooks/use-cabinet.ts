import { useState } from 'react';
import { useCabinetPhysics } from './use-cabinet-physics';
import { useFolderReturn } from './use-folder-return';

export function useCabinet(
  variant: 'folders' | 'words',
  restorationKey?: string,
) {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const position = useFolderReturn(restorationKey, viewport);
  useCabinetPhysics(viewport, variant);
  return { setViewport, ...position };
}
