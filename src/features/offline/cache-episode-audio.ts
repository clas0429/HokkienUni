import { getEpisodeAudioUrls } from "@/domain/episode-audio";
import type { EpisodeContent } from "@/domain/story-content";

const AUDIO_CACHE = "hokkien-story-audio-v1";

export type AudioCacheResult = { cached: number; failed: number };

export async function cacheEpisodeAudio(episode: EpisodeContent): Promise<AudioCacheResult> {
  const urls = getEpisodeAudioUrls(episode);
  if (!("caches" in globalThis)) return { cached: 0, failed: urls.length };

  const cache = await caches.open(AUDIO_CACHE);
  const outcomes = await Promise.all(urls.map(async (url) => {
    try {
      const absoluteUrl = new URL(url, window.location.href);
      if (absoluteUrl.protocol !== "http:" && absoluteUrl.protocol !== "https:") return false;
      const cached = await cache.match(absoluteUrl.href);
      if (cached) return true;

      let response: Response;
      try {
        response = await fetch(absoluteUrl.href, { mode: "cors" });
      } catch {
        response = await fetch(absoluteUrl.href, { mode: "no-cors" });
      }
      if (!response.ok && response.type !== "opaque") return false;
      await cache.put(absoluteUrl.href, response);
      return true;
    } catch {
      return false;
    }
  }));
  return {
    cached: outcomes.filter(Boolean).length,
    failed: outcomes.filter((outcome) => !outcome).length,
  };
}
