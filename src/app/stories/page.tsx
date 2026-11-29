import type { Metadata } from "next";
import { StoryCatalogView } from "@/features/stories/story-catalog-view";
import { loadStoryCatalog } from "@/services/story-content-loader";

export const metadata: Metadata = { title: "故事清單" };

export default async function StoriesPage() {
  const catalog = await loadStoryCatalog();

  return (
    <main className="page-shell" id="main-content" tabIndex={-1}>
      <section className="library-page" aria-labelledby="stories-title">
        <header className="page-heading">
          <h1 id="stories-title">故事清單</h1>
          <p>選擇一集故事，邊聽台詞、邊練習回應。</p>
        </header>
        <StoryCatalogView stories={catalog.stories} episodes={catalog.episodes} />
      </section>
    </main>
  );
}
