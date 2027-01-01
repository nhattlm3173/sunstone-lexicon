import { BookOpen, Bookmark, Layers } from "lucide-react";
import { CatalogStatus } from "@/components/catalog-status";
import { LoadMoreError } from "@/components/data-state";
import { useListEnd } from "@/components/hooks/use-list-end";
import { useSearchPage } from "@/components/hooks/use-search-page";
import { PaperHeading, PaperPanel } from "@/components/paper";
import { Label } from "@/components/ui/label";
import { Layout } from "@/components/ui/layout";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/typography";
import { SearchInput } from "@/components/vocabulary-search";
import type { PracticeScope } from "../lib/get-practice-model";
import styles from "./practice-view.module.css";

const scopeIcons = { learned: BookOpen, difficult: Bookmark, topic: Layers };

export function PracticeScopesSkeleton() {
  return (
    <Layout className="grid gap-1.5" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-11 rounded-xl" />)}
    </Layout>
  );
}

export function PracticeScopePicker({ userId, selected, onSelect }: {
  userId: string;
  selected: string;
  onSelect: (value: PracticeScope) => void;
}) {
  const search = useSearchPage<PracticeScope>({ scope: "practice-groups", userId });
  const { setRoot, setEnd } = useListEnd(search, search.resetKey, search.entries.length);

  function changeScope(id: string) {
    const scope = search.entries.find((entry) => entry.id === id);
    if (scope?.count) onSelect(scope);
  }
  return (
    <PaperPanel as="section" labelledBy="practice-scope-title" tone="blue" className={styles.scopePanel}>
      <PaperHeading id="practice-scope-title">Chọn nhóm từ</PaperHeading>
      <Text as="p" id="practice-scope-description">Luyện theo chủ đề dùng những từ bạn đã học trong bộ đó.</Text>
      <SearchInput value={search.value} onChange={search.setValue} busy={search.busy} label="Tìm nhóm từ để luyện" placeholder="Ví dụ: đi lại, tài chính" />
      <Layout ref={setRoot} key={search.resetKey} className={styles.scopeScroll}>
        {search.loading ? <PracticeScopesSkeleton /> : search.entries.length > 0 && (
          <RadioGroup value={selected} onValueChange={changeScope} aria-labelledby="practice-scope-title"
            aria-describedby="practice-scope-description" className={styles.scopes} orientation="vertical">
            {search.entries.map((scope) => <ScopeOption key={scope.id} scope={scope} selected={scope.id === selected} />)}
          </RadioGroup>
        )}
        {search.retryPage && <LoadMoreError retry={search.retryPage} />}
        {search.hasMore && <Layout ref={setEnd} aria-hidden="true" className="h-px" />}
      </Layout>
      <CatalogStatus result={search} empty={search.query
        ? { title: "Không tìm thấy nhóm từ phù hợp", hint: "Thử tìm theo tên chủ đề khác." }
        : { title: "Chưa có nhóm từ để luyện", hint: "Học từ mới hoặc đánh dấu từ khó để tạo một lượt luyện nhanh." }}
      />
    </PaperPanel>
  );
}

function ScopeOption({ scope: { id, kind, name, count }, selected }: { scope: PracticeScope; selected: boolean }) {
  const Icon = scopeIcons[kind];
  const optionId = `practice-scope-${id}`;

  return (
    <Label htmlFor={optionId} className={styles.scope}>
      <RadioGroupItem id={optionId} value={id} disabled={count === 0 && !selected} />
      <Icon aria-hidden="true" />
      <Text>{name}</Text>
      <Text as="small">{count} từ</Text>
    </Label>
  );
}
