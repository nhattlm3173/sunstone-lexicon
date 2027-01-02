import type { ComponentProps } from 'react';
import { PageMain } from '@/components/page-main';
import type { SiteSection } from '@/components/workspace-navigation';

type SignedInPageProps = Omit<
  ComponentProps<typeof PageMain>,
  'navigationKey' | 'layout' | 'workspace'
> & {
  displayName?: string;
  current: SiteSection;
  navigationKey: string;
  layout?: 'standard' | 'container';
};

export function SignedInPage({
  current,
  displayName,
  ...main
}: SignedInPageProps) {
  return <PageMain {...main} workspace={{ current, displayName }} />;
}
