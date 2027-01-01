import Image from "next/image";
import { siteConfig } from "@/lib/app-config";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const size = compact ? 38 : 192;
  return (
    <Image
      className="brand-mark"
      src={compact ? siteConfig.logo : siteConfig.mascot}
      alt=""
      width={size}
      height={size}
      loading="eager"
      unoptimized
    />
  );
}
