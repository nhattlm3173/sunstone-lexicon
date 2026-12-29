import { Heading, Text } from "@/components/ui/typography";
import type { ReactNode } from "react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export function EmptyState({ eyebrow, title, children, action }: { eyebrow?: string; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Empty className="empty-state">
      <EmptyHeader>
        {eyebrow && <Text className="eyebrow">{eyebrow}</Text>}
        <EmptyTitle><Heading>{title}</Heading></EmptyTitle>
        <EmptyDescription>{children}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent className="empty-action">{action}</EmptyContent>}
    </Empty>
  );
}
