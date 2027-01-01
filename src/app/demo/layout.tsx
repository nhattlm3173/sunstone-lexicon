import type { ReactNode } from 'react';
import { DemoView } from './components/demo-view';

export default function DemoLayout({ children }: { children: ReactNode }) {
  return <DemoView>{children}</DemoView>;
}
