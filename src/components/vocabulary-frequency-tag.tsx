import { PaperTag } from "@/components/paper";
import type { VocabularyFrequency } from "@/lib/vocabulary-frequency";

const rankFormat = new Intl.NumberFormat("vi-VN");

export function VocabularyFrequencyTag({ frequency, className }: { frequency: VocabularyFrequency; className?: string }) {
  return (
    <PaperTag className={className}>
      {frequency.source} · Hạng {rankFormat.format(frequency.rank)}/{rankFormat.format(frequency.total)}
    </PaperTag>
  );
}
