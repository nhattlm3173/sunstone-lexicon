import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';

type Props = {
  action?: { label: string; disabled?: boolean; onClick: () => void };
  reserveAction: boolean;
  showSaveNote: boolean;
  children: ReactNode;
};

export function SessionFooter({
  action,
  reserveAction,
  showSaveNote,
  children,
}: Props) {
  return (
    <Layout className="session-footer">
      {(action || reserveAction) && (
        <Layout className="session-next min-h-12">
          {action && (
            <Button
              size="lg"
              disabled={action.disabled}
              onClick={action.onClick}
            >
              {action.label} <ArrowRight size={17} aria-hidden="true" />
            </Button>
          )}
        </Layout>
      )}
      {children}
      {showSaveNote && (
        <Text as="p" className="demo-note">
          Câu trả lời sẽ được lưu khi hoàn thành lượt.
        </Text>
      )}
    </Layout>
  );
}
