import { readFile } from "node:fs/promises";
import path from "node:path";
import type { EpisodeContent, EpisodeSummary, StorySummary } from "@/domain/story-content";
import { validateEpisodeContent, validateStoryCatalog } from "@/services/content-validator";

export type StoryCatalog = { stories: StorySummary[]; episodes: EpisodeSummary[] };

const CONTENT_ROOT = path.join(process.cwd(), "content", "stories");

function isSafeContentId(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export async function loadStoryCatalog(): Promise<StoryCatalog> {
  const raw = await readFile(path.join(CONTENT_ROOT, "catalog.json"), "utf8");
  const parsed = validateStoryCatalog(JSON.parse(raw) as unknown);
  if (!parsed.valid) throw new Error(`故事目錄格式錯誤：${parsed.errors.join("；")}`);
  return parsed.value;
}

export async function loadPublishedEpisode(storyId: string, episodeId: string): Promise<EpisodeContent | null> {
  if (!isSafeContentId(storyId) || !isSafeContentId(episodeId)) return null;

  const catalog = await loadStoryCatalog();
  const story = catalog.stories.find((candidate) => candidate.id === storyId && candidate.published);
  const episode = catalog.episodes.find(
    (candidate) => candidate.id === episodeId && candidate.storyId === storyId && candidate.published,
  );
  if (!story || !episode || !story.episodeIds.includes(episode.id)) return null;

  const episodePath = path.resolve(CONTENT_ROOT, storyId, "episodes", `${episodeId}.json`);
  if (!episodePath.startsWith(`${CONTENT_ROOT}${path.sep}`)) return null;

  let raw: string;
  try {
    raw = await readFile(episodePath, "utf8");
  } catch {
    return null;
  }

  const parsed = validateEpisodeContent(JSON.parse(raw) as unknown);
  if (!parsed.valid) throw new Error(`集數內容格式錯誤：${parsed.errors.join("；")}`);
  if (parsed.value.id !== episodeId || parsed.value.storyId !== storyId) return null;
  return parsed.value;
}
