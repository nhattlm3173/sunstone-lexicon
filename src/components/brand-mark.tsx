import { Text } from "@/components/ui/typography";
import Image from "next/image";

export function BrandMark() {
  return <Text className="brand-monogram" aria-hidden="true"><Image src="/brand-icon.webp" alt="" width={38} height={38} priority /></Text>;
}
