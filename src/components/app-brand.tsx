import { Layout } from "@/components/ui/layout";
import { Text } from "@/components/ui/typography";
import { BrandMark } from "@/components/brand-mark";

export function AppBrand() {
  return <Layout className="brand"><BrandMark /><Text>Từ vựng TOEIC</Text></Layout>;
}
