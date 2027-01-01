import { appRoutes } from "@/lib/app-config";
import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { ArrowLeft } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { PageMain } from "@/components/page-main";
import { PaperHeading, PaperHero } from "@/components/paper";
import { BrandMark } from "@/components/brand-mark";

export function NotFoundView() {
  return (
    <PageMain navigationKey="not-found">
      <PaperHero className="not-found-desk" labelledBy="not-found-title">
        <Layout>
          <PaperHeading as="h1" id="not-found-title">Trang này nghỉ phép rồi</PaperHeading>
          <Text as="p">Địa chỉ không tồn tại hoặc đã đổi chỗ.</Text>
          <ActionLink variant="outline" href={appRoutes.home}><ArrowLeft aria-hidden="true" /> Về trang chủ</ActionLink>
        </Layout>
        <BrandMark />
      </PaperHero>
    </PageMain>
  );
}
