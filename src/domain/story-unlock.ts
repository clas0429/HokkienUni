import type { EpisodeSummary, StorySummary } from "@/domain/story-content";

export type EpisodeAvailability = "available" | "locked" | "unpublished" | "unavailable";

export function getEpisodeAvailability(
  story: StorySummary,
  episode: EpisodeSummary,
  episodes: EpisodeSummary[],
  completedEpisodeIds: ReadonlySet<string>,
): EpisodeAvailability {
  if (!story.published || !episode.published) return "unpublished";
  if (episode.storyId !== story.id || !story.episodeIds.includes(episode.id)) return "unavailable";
  if (story.format === "standalone" || episode.sequence <= 1) return "available";

  const previousEpisode = episodes.find(
    (candidate) => candidate.storyId === story.id && candidate.sequence === episode.sequence - 1,
  );

  return previousEpisode && completedEpisodeIds.has(previousEpisode.id)
    ? "available"
    : "locked";
}
