import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { NavigationLoadingProvider } from "@/components/navigation-loading-provider";
import { Anchor } from "@/components/ui/anchor";
import { locales, siteConfig } from "@/lib/app-config";
import "./globals.css";
import "./paper-theme.css";

const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], variable: "--app-font", weight: ["400", "500", "600", "700", "800", "900"] });

export const metadata: Metadata = {
  title: { default: siteConfig.title, template: `%s — ${siteConfig.title}` },
  description: siteConfig.description,
  icons: { icon: [siteConfig.icon] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={locales.vietnamese} className={sans.variable}>
      <body>
        <Anchor className="skip-link" href="#main-content">Đi tới nội dung</Anchor>
        <MotionProvider><NavigationLoadingProvider>{children}</NavigationLoadingProvider></MotionProvider>
      </body>
    </html>
  );
}
