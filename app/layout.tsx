import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "夜酿 · 你的私人调酒室",
  description: "发现经典配方，管理家庭酒柜，并与 AI 调酒师一起调整口味、替换材料与创造新酒。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
