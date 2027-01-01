import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { NavigationLoadingProvider } from "@/components/navigation-loading-provider";
import { Anchor } from "@/components/ui/anchor";
import { locales, siteConfig } from "@/lib/app-config";
import { browserColors } from "@/lib/browser-colors.generated";
import { indexableBuild } from "@/lib/seo";
import "./globals.css";
import "./paper-theme.css";

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"], variable: "--app-font", preload: false,
  weight: ["400", "500", "600", "700", "800", "900"],
});

// Apply the system preference before the first paint and follow changes live.
const colorSchemeScript = `
  (() => {
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => document.documentElement.classList.toggle("dark", scheme.matches);
    update();
    scheme.addEventListener("change", update);
  })();
`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.origin),
  applicationName: siteConfig.name,
  robots: indexableBuild ? undefined : { index: false, follow: false },
  title: { default: siteConfig.name, template: `%s — ${siteConfig.name}` },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: browserColors.light },
    { media: "(prefers-color-scheme: dark)", color: browserColors.dark },
  ],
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
