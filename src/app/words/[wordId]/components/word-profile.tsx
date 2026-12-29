import { SignedInPage } from "@/components/signed-in-page";
import { Layout } from "@/components/ui/layout";
import type { getWordProfileModel } from "../lib/get-word-profile-model";
import { WordDetails } from "./word-details";
import { WordProfileHero } from "./word-profile-hero";
import { WordProgress } from "./word-progress";
import styles from "./word-profile.module.css";

export function WordProfile({ email, model }: { email?: string; model: ReturnType<typeof getWordProfileModel> }) {
  const { word, sourceLink } = model;

  return (
    <SignedInPage email={email} current="library" className={styles.main} navigationKey={`/words/${word.id}`}>
      <WordProfileHero word={word} />
      <Layout className={styles.profileGrid}>
        <WordDetails word={word} sourceLink={sourceLink} />
        <WordProgress model={model} />
      </Layout>
    </SignedInPage>
  );
}
