import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EpisodePlayer } from "@/features/player/episode-player";
import { StoryPlayer } from "@/features/player/story-player";
import { loadPublishedEpisode, loadStoryCatalog } from "@/services/story-content-loader";

type EpisodePageProps = {
  params: Promise<{ storyId: string; episodeId: string }>;
  searchParams: Promise<{ mode?: string }>;
};

export async function generateStaticParams() {
  if (process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true") return [];
  const { stories, episodes } = await loadStoryCatalog();
  const publishedEpisodes = episodes
    .filter((episode) => episode.published && stories.some((story) => (
      story.id === episode.storyId && story.published && story.episodeIds.includes(episode.id)
    )))
    .map(({ storyId, id }) => ({ storyId, episodeId: id }));

  // Static export requires one parameter set. This invalid ID renders a 404 for an empty catalog.
  return publishedEpisodes.length > 0 ? publishedEpisodes : [{ storyId: "_", episodeId: "_" }];
}

export default async function EpisodePage({ params, searchParams }: EpisodePageProps) {
  const { storyId, episodeId } = await params;
  const [episode, catalog] = await Promise.all([
    loadPublishedEpisode(storyId, episodeId),
    loadStoryCatalog(),
  ]);
  const story = catalog.stories.find((candidate) => candidate.id === storyId && candidate.published);
  if (!episode || !story) notFound();

  if (process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true") {
    const mode = (await searchParams).mode === "replay" ? "replay" : "main";
    return (
      <main className="page-shell" id="main-content" tabIndex={-1}>
        <StoryPlayer key={`${episode.id}-${mode}`} episode={episode} mode={mode} storyTitle={story.title} />
      </main>
    );
  }

  return (
    <main className="page-shell" id="main-content" tabIndex={-1}>
      <Suspense fallback={<p role="status">正在載入故事…</p>}>
        <EpisodePlayer episode={episode} storyTitle={story.title} />
      </Suspense>
    </main>
  );
}
