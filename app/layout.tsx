import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import InstallPrompt from "@/components/InstallPrompt";
import PwaRegistrar from "@/components/PwaRegistrar";
import "./globals.css";
import "./app.css";

const title = "夜酿 · 你的私人调酒室";
const description = "发现 80 款经典配方，管理家庭酒柜，并与 AI 调酒师一起调整口味、替换材料与创造新酒。";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
  const requestHost = forwardedHost ?? requestHeaders.get("host") ?? "localhost:3000";
  const safeHost = /^[a-z0-9.-]+(?::\d+)?$/i.test(requestHost) ? requestHost : "localhost:3000";
  const forwardedProto = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProto === "http" || forwardedProto === "https"
    ? forwardedProto
    : safeHost.startsWith("localhost")
      ? "http"
      : "https";
  const metadataBase = new URL(`${protocol}://${safeHost}`);

  return {
    metadataBase,
    applicationName: "夜酿",
    title,
    description,
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      locale: "zh_CN",
      title,
      description,
      images: [{ url: new URL("/og.png", metadataBase), width: 1731, height: 909, alt: "夜酿 · 你的私人 AI 调酒室" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [new URL("/og.png", metadataBase)],
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "夜酿",
    },
    formatDetection: { telephone: false },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      shortcut: "/icons/icon-192.png",
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
  };
}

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
