import type { GlossaryTerm } from "@/domain/story-content";

export type FavoriteLine = {
  id: string;
  storyId: string;
  storyTitle: string;
  episodeId: string;
  episodeTitle: string;
  lineId: string;
  speakerName: string;
  hokkienText: string;
  mandarinText: string;
  audioUrl: string;
  glossary: GlossaryTerm[];
  addedAt: string;
};

export function favoriteKey(storyId: string, episodeId: string, lineId: string): string {
  return `${storyId}:${episodeId}:${lineId}`;
}

export function toggleFavorite(
  favorites: Record<string, FavoriteLine>,
  favorite: Omit<FavoriteLine, "id" | "addedAt">,
  addedAt: string,
): Record<string, FavoriteLine> {
  const id = favoriteKey(favorite.storyId, favorite.episodeId, favorite.lineId);
  if (favorites[id]) {
    const remaining = { ...favorites };
    delete remaining[id];
    return remaining;
  }

  return { ...favorites, [id]: { ...favorite, id, addedAt } };
}
