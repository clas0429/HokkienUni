import type { Metadata } from "next";
import Link from "next/link";
import { SiteIcon } from "@/components/site-icon";

export const metadata: Metadata = { title: "目前離線" };

export default function OfflinePage() {
  return (
    <main className="page-shell" id="main-content" tabIndex={-1}>
      <section className="empty-state offline-page" aria-labelledby="offline-title">
        <span className="empty-icon"><SiteIcon name="offline" /></span>
        <h1 id="offline-title">目前離線</h1>
        <p>請重新連線後載入故事。已載入的故事可以繼續遊玩。</p>
        <Link className="secondary-action" href="/stories"><SiteIcon name="back" />返回故事清單</Link>
      </section>
    </main>
  );
}
