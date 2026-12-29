import { EmptyState } from "@/components/empty-state";
import { SignedInPage } from "@/components/signed-in-page";
import { TopicSection } from "@/components/topic-cards";
import type { getTopicSummaries } from "@/lib/data";
import type { LibrarySearchWord } from "../hooks/use-library-search";
import { LibrarySearch } from "./library-search";

export function LibraryView({ email, topics, words }: {
  email?: string;
  topics: ReturnType<typeof getTopicSummaries>;
  words: LibrarySearchWord[];
}) {
  return (
    <SignedInPage email={email} current="library" navigationKey="/library">
      <LibrarySearch words={words}>
        <TopicSection
          id="library-topics"
          topics={topics}
          meta={topics.length > 0 ? `${topics.length} chủ đề` : undefined}
          emptyState={<EmptyState title="Chưa có chủ đề để học">Chủ đề sẽ xuất hiện ở đây khi bộ từ được bổ sung.</EmptyState>}
        />
      </LibrarySearch>
    </SignedInPage>
  );
}
