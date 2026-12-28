import type { ReactNode } from "react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export function EmptyState({ eyebrow, title, children, action }: { eyebrow?: string; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Empty className="empty-state">
      <EmptyHeader>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <EmptyTitle><h2>{title}</h2></EmptyTitle>
        <EmptyDescription>{children}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent className="empty-action">{action}</EmptyContent>}
    </Empty>
  );
}
