"use client";

import { useSearchParams } from "next/navigation";
import type { EpisodeContent } from "@/domain/story-content";
import { StoryPlayer } from "@/features/player/story-player";

export function EpisodePlayer({ episode, storyTitle }: { episode: EpisodeContent; storyTitle: string }) {
  const mode = useSearchParams().get("mode") === "replay" ? "replay" : "main";
  return <StoryPlayer key={`${episode.id}-${mode}`} episode={episode} mode={mode} storyTitle={storyTitle} />;
}
