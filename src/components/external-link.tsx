import type { ComponentProps } from 'react';
import { Anchor } from '@/components/ui/anchor';

export function ExternalLink(
  props: Omit<ComponentProps<'a'>, 'target' | 'rel'> & { href: string },
) {
  return <Anchor {...props} target="_blank" rel="noopener noreferrer" />;
}
