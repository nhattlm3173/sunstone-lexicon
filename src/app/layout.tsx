import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AntdProvider } from "@/components/antd-provider";
import "./globals.css";

const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], variable: "--font-sans", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Từ vựng TOEIC", template: "%s — Từ vựng TOEIC" },
  description: "Học từ vựng theo chủ đề, luyện nhớ và ôn lại đúng lúc.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={sans.variable}>
      <body><AntdRegistry><AntdProvider><a className="skip-link" href="#main-content">Đi tới nội dung</a>{children}</AntdProvider></AntdRegistry></body>
    </html>
  );
}
