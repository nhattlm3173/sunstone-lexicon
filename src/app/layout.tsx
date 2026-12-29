import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { NavigationLoadingProvider } from "@/components/navigation-loading-provider";
import { Anchor } from "@/components/ui/anchor";
import "./globals.css";
import "./paper-theme.css";

const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], variable: "--app-font", weight: ["400", "500", "600", "700", "800", "900"] });

export const metadata: Metadata = {
  title: { default: "Từ vựng TOEIC", template: "%s — Từ vựng TOEIC" },
  description: "Học từ vựng theo chủ đề, luyện nhớ và ôn lại đúng lúc.",
  icons: { icon: [{ url: "/brand-icon.webp", type: "image/webp", sizes: "192x192" }] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={sans.variable}>
      <body>
        <Anchor className="skip-link" href="#main-content">Đi tới nội dung</Anchor>
        <MotionProvider><NavigationLoadingProvider>{children}</NavigationLoadingProvider></MotionProvider>
      </body>
    </html>
  );
}
