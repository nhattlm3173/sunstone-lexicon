import { Layout } from '@/components/ui/layout';
import type { ReactNode } from 'react';
import { MotionMain } from '@/components/motion-elements';
import type { WorkspacePage } from '@/components/navigation-loading-context';
import { PageReady } from '@/components/page-ready';
import { cn } from '@/lib/utils';

const layouts = {
  standard: 'container page-main',
  container: 'container',
  focused: 'focused-main',
};

export function PageMain({
  children,
  layout = 'standard',
  className,
  navigationKey,
  workspace,
}: {
  children: ReactNode;
  layout?: keyof typeof layouts;
  className?: string;
  navigationKey?: string;
  workspace?: WorkspacePage;
}) {
  const main = {
    className: cn(layouts[layout], className),
    id: 'main-content',
    'data-workspace-page': workspace?.current,
  };

  if (!navigationKey)
    return (
      <Layout as="main" {...main}>
        {children}
      </Layout>
    );

  return (
    <MotionMain key={navigationKey} {...main}>
      <PageReady navigationKey={navigationKey} workspace={workspace} />
      {children}
    </MotionMain>
  );
}
