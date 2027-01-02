import type { ComponentProps } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AppLink } from '@/components/app-link';
import { cn } from '@/lib/utils';

export function BackLink({
  children,
  className,
  ...link
}: ComponentProps<typeof AppLink>) {
  return (
    <AppLink {...link} className={cn('back-link', className)}>
      <ArrowLeft size={17} aria-hidden="true" />
      {children}
    </AppLink>
  );
}
