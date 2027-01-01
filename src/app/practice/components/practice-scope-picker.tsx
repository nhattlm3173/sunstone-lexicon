import { BookOpen, Bookmark, Layers } from "lucide-react";
import { PaperHeading, PaperPanel } from "@/components/paper";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Text } from "@/components/ui/typography";
import type { PracticeScope } from "../lib/get-practice-model";
import styles from "./practice-view.module.css";

const scopeIcons = { learned: BookOpen, difficult: Bookmark, topic: Layers };

export function PracticeScopePicker({ scopes, selected, onSelect }: {
  scopes: PracticeScope[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <PaperPanel as="section" labelledBy="practice-scope-title" tone="blue" className={styles.scopePanel}>
      <PaperHeading id="practice-scope-title">Chọn nhóm từ</PaperHeading>
      <Text as="p" id="practice-scope-description">Luyện theo chủ đề dùng những từ bạn đã học trong bộ đó.</Text>
      <RadioGroup
        value={selected} onValueChange={onSelect} aria-labelledby="practice-scope-title"
        aria-describedby="practice-scope-description" className={styles.scopes} orientation="vertical"
      >
        {scopes.map((scope) => <ScopeOption key={scope.id} scope={scope} selected={scope.id === selected} />)}
      </RadioGroup>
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
