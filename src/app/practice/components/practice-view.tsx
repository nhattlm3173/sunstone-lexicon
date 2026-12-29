import { PaperHeading, PaperPanel } from "@/components/paper";
import { SignedInPage } from "@/components/signed-in-page";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import type { PracticeScope } from "../lib/get-practice-model";
import { PracticeSetup } from "./practice-setup";
import styles from "./practice-view.module.css";

export function PracticeView({ email, scopes, initialScope, initialCount, pairUnavailable }: {
  email?: string;
  scopes: PracticeScope[];
  initialScope: string;
  initialCount: 5 | 10;
  pairUnavailable: boolean;
}) {
  return (
    <SignedInPage
      current="practice" email={email} className={styles.main}
      navigationKey={`/practice:${initialScope}:${initialCount}:${pairUnavailable}`}
    >
      <Layout as="header" className={styles.intro}>
        <PaperHeading as="h1" id="practice-title">Luyện nhanh</PaperHeading>
        <Text as="p">Chọn nhóm từ cho một lượt trắc nghiệm ngắn. Lượt luyện giữ nguyên lịch ôn.</Text>
      </Layout>
      {pairUnavailable && (
        <PaperPanel tone="apricot" className={styles.unavailable}>
          <Text as="p">Cặp từ này không còn sẵn để luyện. Bạn có thể chọn một nhóm từ bên dưới.</Text>
        </PaperPanel>
      )}
      <PracticeSetup key={`${initialScope}:${initialCount}`} scopes={scopes} initialScope={initialScope} initialCount={initialCount} />
    </SignedInPage>
  );
}
