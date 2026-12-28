"use client";

import { ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";

export function AntdProvider({ children }: { children: React.ReactNode }) {
  return <ConfigProvider locale={viVN} theme={{ token: {
    colorPrimary: "#8c3957",
    colorText: "#2b252b",
    colorTextSecondary: "#655b63",
    colorBgContainer: "#fffafb",
    colorBorder: "#e9dfe3",
    colorError: "#9d303b",
    borderRadius: 16,
    fontFamily: "var(--font-sans), Arial, sans-serif",
    controlHeight: 46,
  }, components: {
    Button: { primaryShadow: "0 8px 18px rgba(140, 57, 87, .18)" },
    Card: { borderRadiusLG: 28 },
  } }}>{children}</ConfigProvider>;
}
