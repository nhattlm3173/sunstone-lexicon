import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { AppLink as Link } from '@/components/app-link';
import { X } from 'lucide-react';

export function SessionTopbar({
  href,
  children,
}: {
  href: string;
  children?: React.ReactNode;
}) {
  return (
    <Layout className="session-topbar">
      <Link className="session-exit" href={href} aria-label="Thoát phiên học">
        <X size={18} aria-hidden="true" /> <Text>Thoát</Text>
      </Link>
      {children}
    </Layout>
  );
}
