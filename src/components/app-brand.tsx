import { Layout } from '@/components/ui/layout';
import { Text } from '@/components/ui/typography';
import { BrandMark } from '@/components/brand-mark';
import { siteConfig } from '@/lib/app-config';

export function AppBrand() {
  return (
    <Layout className="brand">
      <BrandMark compact />
      <Text>{siteConfig.name}</Text>
    </Layout>
  );
}
