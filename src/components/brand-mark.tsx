import Image from "next/image";
import { siteConfig } from "@/lib/app-config";

export function BrandMark() {
  return <Image className="brand-mark" src={siteConfig.logo} alt="" width={38} height={38} loading="eager" unoptimized />;
}
