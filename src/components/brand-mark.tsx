import Image from "next/image";

export function BrandMark() {
  return <span className="brand-monogram" aria-hidden="true"><Image src="/brand-icon.webp" alt="" width={38} height={38} priority /></span>;
}
