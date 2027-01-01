import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { NavigationLoadingProvider } from "@/components/navigation-loading-provider";
import { Anchor } from "@/components/ui/anchor";
import { locales, siteConfig } from "@/lib/app-config";
import "./globals.css";
import "./paper-theme.css";

const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], variable: "--app-font", weight: ["400", "500", "600", "700", "800", "900"] });

// Apply the system preference before the first paint and follow changes live.
const colorSchemeScript = `
  (() => {
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => document.documentElement.classList.toggle("dark", scheme.matches);
    update();
    scheme.addEventListener("change", update);
  })();
`;

const shareImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Sunstone Lexicon – Học từ vựng TOEIC cùng Sunny",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.origin),
  applicationName: siteConfig.name,
  title: { default: siteConfig.title, template: `%s — ${siteConfig.title}` },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.title}`,
    description: siteConfig.description,
    locale: "vi_VN",
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", images: [shareImage] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={locales.vietnamese} className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorSchemeScript }} />
      </head>
      <body>
        <Anchor className="skip-link" href="#main-content">Đi tới nội dung</Anchor>
        <MotionProvider><NavigationLoadingProvider>{children}</NavigationLoadingProvider></MotionProvider>
      </body>
    </html>
  );
}
