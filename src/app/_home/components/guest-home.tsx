import { appRoutes } from "@/lib/app-config";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { ArrowRight } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { AppBrand } from "@/components/app-brand";
import { AppLink } from "@/components/app-link";
import { PageMain } from "@/components/page-main";
import { PaperHeading, PaperHero } from "@/components/paper";
import { PaperStapler } from "@/components/paper-stapler";
import { TopicPreviewSection } from "@/components/topic-cards";
import { demoWords } from "@/lib/demo-words";
import { DeskPapers } from "./desk-papers";

const sampleTopics = [
  { name: "Văn phòng & lịch họp", term: "deadline" },
  { name: "Tuyển dụng & nhân sự", term: "applicant" },
  { name: "Đơn hàng & vận chuyển", term: "shipment" },
  { name: "Đi lại & du lịch", term: "departure" },
  { name: "Tài chính & kế toán", term: "invoice" },
];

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
          <Text as="p">Xé vé để mở nghĩa, tự kiểm tra và ôn lại từ theo lịch. Học qua những bối cảnh quen thuộc như email, chuyến đi và đơn hàng.</Text>
          <ActionLink className="button paper-button-lime" href={appRoutes.demo}>Học thử {demoWords.length} từ <ArrowRight aria-hidden="true" /></ActionLink>
          <Text className="guest-demo-note">Không cần tài khoản</Text>
        </Layout>
        <DeskPapers
          word={{ topic: "Đi lại & du lịch", term: "departure", meaning: "sự khởi hành" }}
          supportingWord={{ topic: "Tài chính & kế toán", term: "invoice", meaning: "hóa đơn" }}
        ><PaperStapler lime /></DeskPapers>
      </Layout>
    </PaperHero>
  );
}

export function GuestHome({ configured }: { configured: boolean }) {
  return (
    <PageMain layout="container" className="guest-desk" navigationKey={appRoutes.home}>
      <GuestHero configured={configured} />
      <TopicPreviewSection topics={sampleTopics} />
    </PageMain>
  );
}
