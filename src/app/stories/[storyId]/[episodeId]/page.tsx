import { notFound } from "next/navigation";
import { StoryPlayer } from "@/features/player/story-player";
import { loadPublishedEpisode, loadStoryCatalog } from "@/services/story-content-loader";
import type { StoryRunMode } from "@/storage/progress-store";

type EpisodePageProps = {
  params: Promise<{ storyId: string; episodeId: string }>;
  searchParams: Promise<{ mode?: string }>;
};

export default async function EpisodePage({ params, searchParams }: EpisodePageProps) {
  const [{ storyId, episodeId }, query] = await Promise.all([params, searchParams]);
  const [episode, catalog] = await Promise.all([
    loadPublishedEpisode(storyId, episodeId),
    loadStoryCatalog(),
  ]);
  const story = catalog.stories.find((candidate) => candidate.id === storyId && candidate.published);
  if (!episode || !story) notFound();

  const mode: StoryRunMode = query.mode === "replay" ? "replay" : "main";
  return (
    <main className="page-shell">
      <StoryPlayer key={`${episode.id}-${mode}`} episode={episode} mode={mode} storyTitle={story.title} />
    </main>
  );
}
