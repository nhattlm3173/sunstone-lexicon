import { Text } from "@/components/ui/typography";
import { siteConfig } from "@/lib/app-config";
import Image from "next/image";

export function BrandMark() {
  return <Text className="brand-monogram" aria-hidden="true"><Image src={siteConfig.icon.url} alt="" width={38} height={38} priority unoptimized /></Text>;
}
