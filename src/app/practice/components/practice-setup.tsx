'use client';

import { appRoutes, type PracticeRoundCount } from '@/lib/app-config';
import { ArrowRight } from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { DataState } from '@/components/data-state';
import { PaperPanel } from '@/components/paper';
import { Layout } from '@/components/ui/layout';
import { usePracticeSetup } from '../hooks/use-practice-setup';
import type { PracticeScope } from '../lib/get-practice-model';
import { PracticeRoundOptions } from './practice-round-options';
import { PracticeScopePicker } from './practice-scope-picker';
import styles from './practice-view.module.css';

export function PracticeSetup({
  userId,
  initialScope,
  initialCount,
  canPractice,
  pairUnavailable,
}: {
  userId: string;
  initialScope: PracticeScope;
  initialCount: PracticeRoundCount;
  canPractice: boolean;
  pairUnavailable?: boolean;
}) {
  const { scope, count, actualCount, selectScope, selectCount, startHref } =
    usePracticeSetup(initialScope, initialCount);

  if (!canPractice) return <PracticeEmpty pairUnavailable={pairUnavailable} />;

  return (
    <Layout className={styles.setup}>
      <PracticeScopePicker
        userId={userId}
        selected={scope.id}
        onSelect={selectScope}
      />
      <PracticeRoundOptions
        scopeName={scope.name}
        count={count}
        actualCount={actualCount}
        startHref={startHref}
        onSelect={selectCount}
      />
    </Layout>
  );
}

function PracticeEmpty({ pairUnavailable }: { pairUnavailable?: boolean }) {
  return (
    <PaperPanel as="section" labelledBy="practice-empty-title" tone="blue">
      <DataState
        heading="h2"
        titleId="practice-empty-title"
        kind={pairUnavailable ? 'error' : 'empty'}
        title={
          pairUnavailable
            ? 'Cặp từ này không còn sẵn để luyện'
            : 'Chưa có từ để luyện'
        }
        hint="Học từ mới hoặc đánh dấu từ khó để tạo một lượt luyện nhanh."
        action={
          <ActionLink href={appRoutes.library}>
            Mở bộ từ <ArrowRight aria-hidden="true" />
          </ActionLink>
        }
      />
    </PaperPanel>
  );
}
