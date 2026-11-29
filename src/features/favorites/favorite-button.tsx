"use client";

import { useEffect, useState } from "react";
import type { FavoriteLine } from "@/domain/favorite";
import { isFavorite, toggleStoredFavorite } from "@/storage/favorite-store";

type FavoriteButtonProps = {
  line: Omit<FavoriteLine, "id" | "addedAt">;
  onChange?: (saved: boolean) => void;
};

export function FavoriteButton({ line, onChange }: FavoriteButtonProps) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    isFavorite(line.storyId, line.episodeId, line.lineId).then((value) => {
      if (!cancelled) setSaved(value);
    }).catch(() => {
      if (!cancelled) setError(true);
    }).finally(() => {
      if (!cancelled) setReady(true);
    });
    return () => { cancelled = true; };
  }, [line.episodeId, line.lineId, line.storyId]);

  async function toggle() {
    try {
      const nextSaved = await toggleStoredFavorite(line);
      setSaved(nextSaved);
      onChange?.(nextSaved);
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <span className="favorite-control">
      <button type="button" aria-pressed={saved} disabled={!ready} onClick={() => { void toggle(); }}>
        {saved ? "取消收藏" : "收藏台詞"}
      </button>
      {error && <span className="error-message" role="alert">收藏未保存，請重試。</span>}
    </span>
  );
}
