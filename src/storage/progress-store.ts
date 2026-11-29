import type { StoryRunState } from "@/domain/story-flow";
import { readStoredValue, readStoredValues, writeStoredValue } from "@/storage/player-database";

export type StoryRunMode = "main" | "replay";

export type SavedEpisodeProgress = {
  storyId: string;
  episodeId: string;
  mode: StoryRunMode;
  run: StoryRunState;
  updatedAt: string;
};

const PROGRESS_KEY_PREFIX = "progress:";

function progressKey(storyId: string, episodeId: string, mode: StoryRunMode): string {
  return `${PROGRESS_KEY_PREFIX}${storyId}:${episodeId}:${mode}`;
}

export function loadEpisodeProgress(
  storyId: string,
  episodeId: string,
  mode: StoryRunMode = "main",
): Promise<SavedEpisodeProgress | undefined> {
  return readStoredValue<SavedEpisodeProgress>(progressKey(storyId, episodeId, mode));
}

export function loadProgressIndex(): Promise<SavedEpisodeProgress[]> {
  return readStoredValues<SavedEpisodeProgress>(PROGRESS_KEY_PREFIX);
}

export function saveEpisodeProgress(
  storyId: string,
  episodeId: string,
  mode: StoryRunMode,
  run: StoryRunState,
): Promise<void> {
  return writeStoredValue(progressKey(storyId, episodeId, mode), {
    storyId,
    episodeId,
    mode,
    run,
    updatedAt: new Date().toISOString(),
  });
}
