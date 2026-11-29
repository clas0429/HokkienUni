import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="page-shell">
      <section className="empty-state">
        <h1>目前離線</h1>
        <p>請重新連線後載入故事。已載入的故事可以繼續遊玩。</p>
        <Link className="catalog-action" href="/stories">返回故事清單</Link>
      </section>
    </main>
  );
}
