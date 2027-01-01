"use client";

import { httpStatus } from "@/lib/app-config";
import { NotFoundView } from "@/app/_not-found/components/not-found-view";
import { useWorkspaceData, type Viewer } from "@/components/workspace-data/use-workspace-data";
import { WorkspaceDataStatus } from "@/components/workspace-data/workspace-data-view";
import { SignedInPage } from "@/components/signed-in-page";
import { Layout } from "@/components/ui/layout";
import { wordProfileHref } from "@/lib/vocabulary-path";
import type { getWordDetails } from "../lib/get-word-profile-model";
import { WordDetails } from "@/components/word-details";
import { WordProfileHero } from "@/components/word-profile-hero";
import { WordProgress, WordProgressPanel, WordProgressSkeleton } from "./word-progress";
import { WordSenses } from "./word-senses";
import styles from "@/components/word-profile.module.css";

export function CachedWord({ userId, email, initial }: Viewer & { initial: ReturnType<typeof getWordDetails> }) {
  const { data, error, mutate } = useWorkspaceData(userId, "word", initial.word.id);
  if (error?.status === httpStatus.notFound) return <NotFoundView />;
  if (error?.status === httpStatus.unauthorized) return null;
  const { word, senses, sourceLink } = data ?? initial;

  return (
    <SignedInPage email={email} current="library" className={styles.main} navigationKey={wordProfileHref(word)}>
      <WordProfileHero word={word} />
      <Layout className={styles.profileGrid}>
        <Layout className={styles.details}>
          {senses.length > 1 && <WordSenses active={word} senses={senses} />}
          <WordDetails word={word} sourceLink={sourceLink} />
        </Layout>
        <WordProgressPanel multiple={senses.length > 1}>
          {data ? <WordProgress model={data} /> : (
            <WorkspaceDataStatus
              error={error} retry={() => void mutate()} label="Đang tải tiến độ học…"
              fallback={<WordProgressSkeleton />}
            />
          )}
        </WordProgressPanel>
      </Layout>
    </SignedInPage>
  );
}
