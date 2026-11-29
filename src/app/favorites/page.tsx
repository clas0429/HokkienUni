import type { Metadata } from "next";
import { FavoritesView } from "@/features/favorites/favorites-view";

export const metadata: Metadata = { title: "收藏台詞" };

export default function FavoritesPage() {
  return (
    <main className="page-shell" id="main-content" tabIndex={-1}>
      <FavoritesView />
    </main>
  );
}
