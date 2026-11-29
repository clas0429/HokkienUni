import Ajv2020 from "ajv/dist/2020";
import type { EpisodeContent, EpisodeSummary, StorySummary } from "@/domain/story-content";
import episodeSchema from "../../content/schemas/episode.schema.json";
import catalogSchema from "../../content/schemas/catalog.schema.json";

const ajv = new Ajv2020({ allErrors: true, strict: true });
const validateEpisodeShape = ajv.compile<EpisodeContent>(episodeSchema);
const validateCatalogShape = ajv.compile<{ stories: StorySummary[]; episodes: EpisodeSummary[] }>(catalogSchema);

export type ContentValidation<T> = { valid: true; value: T } | { valid: false; errors: string[] };

function schemaErrors(errors: typeof validateEpisodeShape.errors): string[] {
  return (errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message ?? "格式錯誤"}`);
}

export function validateEpisodeContent(value: unknown): ContentValidation<EpisodeContent> {
  if (!validateEpisodeShape(value)) {
    return { valid: false, errors: schemaErrors(validateEpisodeShape.errors) };
  }

  const episode = value as EpisodeContent;
  const errors: string[] = [];
  const glossaryIds = new Set(episode.glossary.map((term) => term.id));
  const beatIds = new Set<string>();
  const lineIds = new Set<string>();

  episode.beats.forEach((beat, index) => {
    if (beatIds.has(beat.id)) errors.push(`/beats/${index}/id 重複`);
    beatIds.add(beat.id);
    if (beat.kind === "ending" && index !== episode.beats.length - 1) {
      errors.push(`/beats/${index} 結尾節點必須是最後一個節點`);
    }
    const lines = beat.kind === "dialogue"
      ? [beat.line]
      : beat.kind === "choice"
        ? beat.options.flatMap((option) => option.response)
        : [];
    for (const line of lines) {
      if (lineIds.has(line.id)) errors.push(`/beats/${index} 台詞識別碼重複：${line.id}`);
      lineIds.add(line.id);
      for (const glossaryId of line.glossaryTermIds ?? []) {
        if (!glossaryIds.has(glossaryId)) errors.push(`/beats/${index} 找不到詞語說明：${glossaryId}`);
      }
    }
    if (beat.kind === "choice") {
      const optionIds = beat.options.map((option) => option.id);
      if (new Set(optionIds).size !== optionIds.length) errors.push(`/beats/${index}/options 選項識別碼重複`);
    }
  });

  if (episode.beats.at(-1)?.kind !== "ending") errors.push("/beats 必須以結尾節點結束");
  return errors.length ? { valid: false, errors } : { valid: true, value: episode };
}

export function validateStoryCatalog(value: unknown): ContentValidation<{ stories: StorySummary[]; episodes: EpisodeSummary[] }> {
  if (!validateCatalogShape(value)) {
    return { valid: false, errors: schemaErrors(validateCatalogShape.errors) };
  }

  const catalog = value as { stories: StorySummary[]; episodes: EpisodeSummary[] };
  const errors: string[] = [];
  const storyIds = new Set(catalog.stories.map((story) => story.id));
  const episodeIds = new Set(catalog.episodes.map((episode) => episode.id));

  if (storyIds.size !== catalog.stories.length) errors.push("/stories 故事識別碼重複");
  if (episodeIds.size !== catalog.episodes.length) errors.push("/episodes 集數識別碼重複");
  catalog.episodes.forEach((episode, index) => {
    if (!storyIds.has(episode.storyId)) errors.push(`/episodes/${index}/storyId 找不到所屬故事`);
  });
  catalog.stories.forEach((story, index) => {
    for (const episodeId of story.episodeIds) {
      if (!episodeIds.has(episodeId)) errors.push(`/stories/${index}/episodeIds 找不到集數：${episodeId}`);
    }
  });

  return errors.length ? { valid: false, errors } : { valid: true, value: catalog };
}
