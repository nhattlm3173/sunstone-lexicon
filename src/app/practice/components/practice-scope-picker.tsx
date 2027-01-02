import { BookOpen, Bookmark, Layers } from 'lucide-react';
import { CatalogStatus } from '@/components/catalog-status';
import { PaperHeading, PaperPanel } from '@/components/paper';
import { Label } from '@/components/ui/label';
import { Layout } from '@/components/ui/layout';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/typography';
import { SearchInput } from '@/components/vocabulary-search';
import { VirtualList } from '@/components/virtual-list/virtual-list';
import { usePracticeScopePicker } from '../hooks/use-practice-scope-picker';
import type { PracticeScope } from '../lib/get-practice-model';
import styles from './practice-view.module.css';

const scopeIcons = { learned: BookOpen, difficult: Bookmark, topic: Layers };

export function PracticeScopesSkeleton() {
  return (
    <Layout className="grid gap-1.5" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-11 rounded-xl" />
      ))}
    </Layout>
  );
}

export function PracticeScopePicker({
  userId,
  selected,
  onSelect,
}: {
  userId: string;
  selected: string;
  onSelect: (value: PracticeScope) => void;
}) {
  const { search, group, selectedIndex, changeScope, moveScope } =
    usePracticeScopePicker(userId, selected, onSelect);
  return (
    <PaperPanel
      as="section"
      labelledBy="practice-scope-title"
      tone="blue"
      className={styles.scopePanel}
    >
      <PaperHeading id="practice-scope-title">Chọn nhóm từ</PaperHeading>
      <Text as="p" id="practice-scope-description">
        Luyện theo chủ đề dùng những từ bạn đã học trong bộ đó.
      </Text>
      <SearchInput
        value={search.value}
        onChange={search.setValue}
        busy={search.busy}
        label="Tìm nhóm từ để luyện"
        placeholder="Ví dụ: đi lại, tài chính"
      />
      {search.loading ? (
        <PracticeScopesSkeleton />
      ) : (
        search.entries.length > 0 && (
          <RadioGroup
            ref={group}
            value={selected}
            onValueChange={changeScope}
            onKeyDownCapture={moveScope}
            aria-labelledby="practice-scope-title"
            aria-describedby="practice-scope-description"
            orientation="vertical"
          >
            <VirtualList
              key={search.resetKey}
              scroll="container"
              className={styles.scopeScroll}
              radioOptions
              paging={search}
              items={search.entries}
              retainedIndex={selectedIndex}
              getItemKey={({ id }) => id}
              estimateRowHeight={50}
              renderItem={(scope, index) => (
                <ScopeOption
                  scope={scope}
                  selected={scope.id === selected}
                  position={index + 1}
                  total={search.total}
                />
              )}
            />
          </RadioGroup>
        )
      )}
      <CatalogStatus
        result={search}
        empty={
          search.query
            ? {
                title: 'Không tìm thấy nhóm từ phù hợp',
                hint: 'Thử tìm theo tên chủ đề khác.',
              }
            : {
                title: 'Chưa có nhóm từ để luyện',
                hint: 'Học từ mới hoặc đánh dấu từ khó để tạo một lượt luyện nhanh.',
              }
        }
      />
    </PaperPanel>
  );
}

function ScopeOption({
  scope: { id, kind, name, count },
  selected,
  position,
  total,
}: {
  scope: PracticeScope;
  selected: boolean;
  position: number;
  total: number;
}) {
  const Icon = scopeIcons[kind];
  const optionId = `practice-scope-${id}`;

  return (
    <Label htmlFor={optionId} className={styles.scope}>
      <RadioGroupItem
        id={optionId}
        value={id}
        disabled={count === 0 && !selected}
        data-scope-id={id}
        aria-posinset={position}
        aria-setsize={total}
      />
      <Icon aria-hidden="true" />
      <Text>{name}</Text>
      <Text as="small">{count} từ</Text>
    </Label>
  );
}
