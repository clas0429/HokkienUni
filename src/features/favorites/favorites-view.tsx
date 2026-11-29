"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
    <section className="favorites-page" aria-labelledby="favorites-title">
      <Link className="back-link" href="/stories">回故事清單</Link>
      <p className="eyebrow">個人收藏</p>
      <h1 id="favorites-title">收藏台詞</h1>
      {loading && <p role="status">正在讀取收藏…</p>}
      {error && <p className="error-message" role="alert">無法讀取收藏，請重新整理頁面。</p>}
      {!loading && !error && favorites.length === 0 && (
        <div className="empty-state"><h2>還沒有收藏台詞</h2><p>遊玩故事時可以收藏喜歡的台詞。</p></div>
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
