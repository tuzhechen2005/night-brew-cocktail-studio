"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "night-brew-install-dismissed";
const DISMISS_DAYS = 7;

function wasRecentlyDismissed() {
  try {
    const dismissedAt = Number(window.localStorage.getItem(DISMISS_KEY));
    return dismissedAt > Date.now() - DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function isStandalone() {
  const iosStandalone = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return window.matchMedia("(display-mode: standalone)").matches || iosStandalone;
}

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos] = useState(
    () => typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window),
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone() || wasRecentlyDismissed()) return;

    let ready = isIos;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const reveal = () => {
      if (ready) setVisible(true);
    };
    const scheduleReveal = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(reveal, 6500);
    };
    const capturePrompt = (event: Event) => {
      event.preventDefault();
      ready = true;
      setInstallEvent(event as BeforeInstallPromptEvent);
      scheduleReveal();
    };
    const installed = () => {
      setVisible(false);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", installed);
    if (isIos) scheduleReveal();

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", installed);
    };
  }, [isIos]);

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Private browsing can deny storage. Hiding for this session is enough.
    }
    setVisible(false);
  };

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
    else dismiss();
    setInstallEvent(null);
  };

  if (!visible || (!installEvent && !isIos)) return null;

  return (
    <aside className="install-prompt" aria-labelledby="install-prompt-title">
      <Image src="/icons/icon-192.png" alt="" width={48} height={48} />
      <div>
        <strong id="install-prompt-title">把夜酿装进口袋</strong>
        {isIos ? (
          <p>点浏览器底部的“分享”按钮，再选“添加到主屏幕”。</p>
        ) : (
          <p>像 App 一样打开，常用酒谱离线也能查看。</p>
        )}
      </div>
      {!isIos && (
        <button className="install-prompt__action" type="button" onClick={install}>
          安装
        </button>
      )}
      <button className="install-prompt__close" type="button" onClick={dismiss} aria-label="暂不安装">
        ×
      </button>
    </aside>
  );
}
