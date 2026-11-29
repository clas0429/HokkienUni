import type { FavoriteLine } from "@/domain/favorite";
import { favoriteKey, toggleFavorite } from "@/domain/favorite";
import { readStoredValue, updateStoredValue } from "@/storage/player-database";

const FAVORITES_KEY = "favorites";

export async function loadFavorites(): Promise<FavoriteLine[]> {
  const favorites = await readStoredValue<Record<string, FavoriteLine>>(FAVORITES_KEY);
  return Object.values(favorites ?? {}).sort((left, right) => right.addedAt.localeCompare(left.addedAt));
}

export async function isFavorite(storyId: string, episodeId: string, lineId: string): Promise<boolean> {
  const favorites = await readStoredValue<Record<string, FavoriteLine>>(FAVORITES_KEY);
  return Boolean(favorites?.[favoriteKey(storyId, episodeId, lineId)]);
}

export async function toggleStoredFavorite(
  favorite: Omit<FavoriteLine, "id" | "addedAt">,
): Promise<boolean> {
  const updated = await updateStoredValue<Record<string, FavoriteLine>>(
    FAVORITES_KEY,
    () => ({}),
    (current) => toggleFavorite(current, favorite, new Date().toISOString()),
  );
  return Boolean(updated[favoriteKey(favorite.storyId, favorite.episodeId, favorite.lineId)]);
}
