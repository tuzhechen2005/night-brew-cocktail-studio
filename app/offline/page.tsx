import Image from "next/image";
import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="offline-page">
      <section>
        <Image src="/icons/icon-192.png" width={88} height={88} alt="夜酿" priority />
        <p className="offline-page__eyebrow">NIGHT BREW · OFFLINE</p>
        <h1>网络暂时离席，<br />灵感还在杯中。</h1>
        <p>已看过的配方仍可从缓存打开。恢复网络后，夜酿会自动为你续上完整酒单与 AI 调酒师。</p>
        <Link href="/">返回夜酿</Link>
      </section>
    </main>
  );
}
