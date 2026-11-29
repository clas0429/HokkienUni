import type { EpisodeContent } from "@/domain/story-content";

export function getEpisodeAudioUrls(episode: EpisodeContent): string[] {
  const urls = new Set<string>();
  for (const beat of episode.beats) {
    if (beat.kind === "dialogue") {
      urls.add(beat.line.audioUrl);
      continue;
    }
    if (beat.kind === "choice") {
      for (const option of beat.options) {
        if (option.language === "hokkien") urls.add(option.audioUrl);
        for (const response of option.response) urls.add(response.audioUrl);
      }
    }
  }
  for (const term of episode.glossary) urls.add(term.example.audioUrl);
  return [...urls];
}
