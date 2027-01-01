import { appRoutes, locales, siteConfig } from "@/lib/app-config";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { ArrowRight } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { AppBrand } from "@/components/app-brand";
import { AppLink } from "@/components/app-link";
import { PageMain } from "@/components/page-main";
import { PaperHeading, PaperHero } from "@/components/paper";
import { BrandMark } from "@/components/brand-mark";
import { JsonLd } from "@/components/json-ld";
import { SearchLanding } from "@/components/search-landing";
import { demoWords } from "@/lib/demo-words";
import { absoluteUrl } from "@/lib/seo";
import { DeskPapers } from "./desk-papers";
import { DeskTopicFolders } from "./desk-topic-folders";

function GuestHero({ configured }: { configured: boolean }) {
  return (
    <PaperHero labelledBy="welcome-title" className="guest-hero">
      <Layout as="header" className="guest-topbar">
        <AppBrand />
        {configured && <AppLink className="guest-login" href={appRoutes.login}>Đăng nhập</AppLink>}
      </Layout>
      <Layout className="guest-hero-grid">
        <Layout className="guest-hero-copy">
          <PaperHeading as="h1" id="welcome-title">Ghim từ TOEIC vào đầu</PaperHeading>
          <Text as="p">Học từ vựng TOEIC theo chủ đề qua email, chuyến đi và đơn hàng. Xé vé xem nghĩa tiếng Việt, tự kiểm tra và ôn lại theo lịch.</Text>
          <ActionLink className="button paper-action" href={appRoutes.demo}>Học thử {demoWords.length} thẻ <ArrowRight aria-hidden="true" /></ActionLink>
          <AppLink className="text-link guest-vocabulary-link" href={appRoutes.publicVocabulary}>Tra cứu từ vựng</AppLink>
          <Text className="guest-demo-note">Không cần tài khoản</Text>
        </Layout>
        <DeskPapers
          word={{ topic: "Đi lại & du lịch", term: "departure", meaning: "sự khởi hành" }}
          supportingWord={{ topic: "Tài chính & kế toán", term: "invoice", meaning: "hóa đơn" }}
        ><BrandMark /></DeskPapers>
      </Layout>
    </PaperHero>
  );
}

export function GuestHome({ configured }: { configured: boolean }) {
  return (
    <PageMain layout="container" className="guest-desk" navigationKey={appRoutes.home}>
      <SearchLanding />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: siteConfig.name,
        url: absoluteUrl(appRoutes.home),
        inLanguage: locales.vietnamese,
      }} />
      <GuestHero configured={configured} />
      <DeskTopicFolders />
    </PageMain>
  );
}
