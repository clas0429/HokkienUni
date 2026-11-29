import { describe, expect, it } from "vitest";
import type { EpisodeSummary, StorySummary } from "./story-content";
import { getEpisodeAvailability } from "./story-unlock";

const story: StorySummary = {
  id: "campus-life",
  title: "",
  summary: "",
  format: "serial",
  episodeIds: ["episode-1", "episode-2"],
  published: true,
};

const episodes: EpisodeSummary[] = [
  { id: "episode-1", storyId: story.id, title: "", sequence: 1, published: true },
  { id: "episode-2", storyId: story.id, title: "", sequence: 2, published: true },
];

describe("getEpisodeAvailability", () => {
  it("makes the first published episode available", () => {
    expect(getEpisodeAvailability(story, episodes[0], episodes, new Set())).toBe("available");
  });

  it("locks a serial episode until its immediate predecessor is complete", () => {
    expect(getEpisodeAvailability(story, episodes[1], episodes, new Set())).toBe("locked");
    expect(getEpisodeAvailability(story, episodes[1], episodes, new Set(["episode-1"]))).toBe(
      "available",
    );
  });

  it("makes a published standalone story available without a completion record", () => {
    const standalone = { ...story, format: "standalone" as const };
    expect(getEpisodeAvailability(standalone, episodes[1], episodes, new Set())).toBe("available");
  });

  it("does not expose unpublished stories or episodes", () => {
    expect(
      getEpisodeAvailability({ ...story, published: false }, episodes[0], episodes, new Set()),
    ).toBe("unpublished");
    expect(
      getEpisodeAvailability(story, { ...episodes[0], published: false }, episodes, new Set()),
    ).toBe("unpublished");
  });

  it("does not make an episode from another story available", () => {
    expect(
      getEpisodeAvailability(
        story,
        { ...episodes[0], storyId: "different-story" },
        episodes,
        new Set(),
      ),
    ).toBe("unavailable");
  });
});
