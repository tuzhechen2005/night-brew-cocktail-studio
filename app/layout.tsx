import type { Metadata, Viewport } from "next";
import InstallPrompt from "@/components/InstallPrompt";
import PwaRegistrar from "@/components/PwaRegistrar";
import "./globals.css";
import "./app.css";

export const metadata: Metadata = {
  applicationName: "夜酿",
  title: "夜酿 · 你的私人调酒室",
  description: "发现经典配方，管理家庭酒柜，并与 AI 调酒师一起调整口味、替换材料与创造新酒。",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "夜酿",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icons/icon-192.png",
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#102820",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        {children}
        <PwaRegistrar />
        <InstallPrompt />
      </body>
    </html>
  );
}
