import Link from "next/link";
import { StoryCatalogView } from "@/features/stories/story-catalog-view";
import { loadStoryCatalog } from "@/services/story-content-loader";

export default async function StoriesPage() {
  const catalog = await loadStoryCatalog();

  return (
    <main className="page-shell">
      <section className="stories-page" aria-labelledby="stories-title">
        <Link className="back-link" href="/">回首頁</Link>
        <header className="stories-heading">
          <p className="eyebrow">訪客遊玩</p>
          <h1 id="stories-title">故事清單</h1>
          <nav className="catalog-nav" aria-label="遊戲選單">
            <Link className="back-link" href="/favorites">收藏台詞</Link>
            <Link className="back-link" href="/settings">設定</Link>
          </nav>
        </header>
        <StoryCatalogView stories={catalog.stories} episodes={catalog.episodes} />
      </section>
    </main>
  );
}
