"use client";

import { appRoutes, type PracticeRoundCount } from "@/lib/app-config";
import { ArrowRight } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { PaperHeading, PaperPanel } from "@/components/paper";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { usePracticeSetup } from "../hooks/use-practice-setup";
import type { PracticeScope } from "../lib/get-practice-model";
import { PracticeRoundOptions } from "./practice-round-options";
import { PracticeScopePicker } from "./practice-scope-picker";
import styles from "./practice-view.module.css";

export function PracticeSetup({ scopes, initialScope, initialCount }: {
  scopes: PracticeScope[];
  initialScope: string;
  initialCount: PracticeRoundCount;
}) {
  const { scope, count, actualCount, selectScope, selectCount, startHref } = usePracticeSetup(scopes, initialScope, initialCount);

  if (!scopes.some((option) => option.count > 0)) return <PracticeEmpty />;

  return (
    <Layout className={styles.setup}>
      <PracticeScopePicker scopes={scopes} selected={scope} onSelect={selectScope} />
      <PracticeRoundOptions count={count} actualCount={actualCount} startHref={startHref} onSelect={selectCount} />
    </Layout>
  );
}

function PracticeEmpty() {
  return (
    <PaperPanel as="section" labelledBy="practice-empty-title" tone="apricot" className={styles.empty}>
      <PaperHeading id="practice-empty-title">Chưa có từ để luyện</PaperHeading>
      <Text as="p">Học từ mới hoặc đánh dấu từ khó để tạo một lượt luyện nhanh.</Text>
      <ActionLink href={appRoutes.library}>Mở bộ từ <ArrowRight aria-hidden="true" /></ActionLink>
    </PaperPanel>
  );
}
