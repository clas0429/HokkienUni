"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { SiteIcon } from "@/components/site-icon";
import type { FavoriteLine } from "@/domain/favorite";
import { AudioControls } from "@/features/audio/audio-controls";
import { FavoriteButton } from "@/features/favorites/favorite-button";
import { GlossaryDialog, GlossaryTrigger } from "@/features/glossary/glossary-dialog";
import { loadFavorites } from "@/storage/favorite-store";
import { pauseAllAudio } from "@/features/audio/audio-bus";

function favoriteSnapshot(favorite: FavoriteLine) {
  return {
    storyId: favorite.storyId,
    storyTitle: favorite.storyTitle,
    episodeId: favorite.episodeId,
    episodeTitle: favorite.episodeTitle,
    lineId: favorite.lineId,
    speakerName: favorite.speakerName,
    hokkienText: favorite.hokkienText,
    mandarinText: favorite.mandarinText,
    audioUrl: favorite.audioUrl,
    glossary: favorite.glossary,
  };
}

export function FavoritesView() {
  const [favorites, setFavorites] = useState<FavoriteLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [glossary, setGlossary] = useState<FavoriteLine["glossary"] | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadFavorites().then((items) => {
      if (!cancelled) setFavorites(items);
    }).catch(() => {
      if (!cancelled) setError(true);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="library-page" aria-labelledby="favorites-title">
      <header className="page-heading">
        <h1 id="favorites-title">收藏台詞</h1>
        <p>重聽收藏的閩南語台詞，隨時複習。</p>
      </header>
      {loading && <p className="loading-state" role="status">正在讀取收藏…</p>}
      {error && <p className="error-message" role="alert">無法讀取收藏，請重新整理頁面。</p>}
      {!loading && !error && favorites.length === 0 && (
        <EmptyState icon="bookmark" title="還沒有收藏台詞" description="遊玩故事時，按下台詞旁的收藏按鈕即可加入。">
          <Link className="secondary-action" href="/stories" prefetch={process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? false : undefined}>
            前往故事清單<SiteIcon name="arrow" />
          </Link>
        </EmptyState>
      )}
      <div className="favorites-list">
        {favorites.map((favorite) => (
          <article className="favorite-card" key={favorite.id}>
            <p className="favorite-context">{favorite.storyTitle}・{favorite.episodeTitle}・{favorite.speakerName}</p>
            <p className="hokkien-line">{favorite.hokkienText}</p>
            <details>
              <summary>查看華語意思</summary>
              <p className="mandarin-line">{favorite.mandarinText}</p>
            </details>
            <AudioControls audioUrl={favorite.audioUrl} />
            <div className="favorite-actions">
              <FavoriteButton
                line={favoriteSnapshot(favorite)}
                onChange={(saved) => { if (!saved) setFavorites((current) => current.filter((item) => item.id !== favorite.id)); }}
              />
              <GlossaryTrigger terms={favorite.glossary} onClick={() => { pauseAllAudio(); setGlossary(favorite.glossary); }} />
            </div>
          </article>
        ))}
      </div>
      {glossary && <GlossaryDialog terms={glossary} onClose={() => setGlossary(null)} />}
    </section>
  );
}
