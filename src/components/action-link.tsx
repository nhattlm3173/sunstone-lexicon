import type { ComponentProps } from 'react';
import { AppLink } from '@/components/app-link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ActionLink({
  className,
  variant,
  ...link
}: ComponentProps<typeof AppLink> & {
  variant?: ComponentProps<typeof Button>['variant'];
}) {
  return (
    <Button
      asChild
      size="lg"
      variant={variant}
      className={cn('action-link', className)}
    >
      <AppLink {...link} />
    </Button>
  );
}
