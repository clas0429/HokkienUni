import { describe, expect, it } from "vitest";
import type { FavoriteLine } from "./favorite";
import { favoriteKey, toggleFavorite } from "./favorite";

const favorite: Omit<FavoriteLine, "id" | "addedAt"> = {
  storyId: "story-1",
  storyTitle: "故事標題",
  episodeId: "episode-1",
  episodeTitle: "集數標題",
  lineId: "line-1",
  speakerName: "角色",
  hokkienText: "台語原文",
  mandarinText: "華語意思",
  audioUrl: "/audio/line.mp3",
  glossary: [],
};

describe("favorite lines", () => {
  it("adds a favorite with its story context and timestamp", () => {
    const result = toggleFavorite({}, favorite, "2026-01-01T00:00:00.000Z");
    const id = favoriteKey(favorite.storyId, favorite.episodeId, favorite.lineId);
    expect(result[id]).toEqual({ ...favorite, id, addedAt: "2026-01-01T00:00:00.000Z" });
  });

  it("removes an existing favorite without changing other lines", () => {
    const other = { ...favorite, lineId: "line-2" };
    const favorites = toggleFavorite(toggleFavorite({}, favorite, "2026-01-01"), other, "2026-01-02");
    const result = toggleFavorite(favorites, favorite, "2026-01-03");
    expect(result).toEqual({ [favoriteKey(other.storyId, other.episodeId, other.lineId)]: {
      ...other,
      id: favoriteKey(other.storyId, other.episodeId, other.lineId),
      addedAt: "2026-01-02",
    } });
  });
});
