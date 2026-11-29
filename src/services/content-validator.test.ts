import { describe, expect, it } from "vitest";
import { validateEpisodeContent, validateStoryCatalog } from "./content-validator";
import type { EpisodeContent } from "@/domain/story-content";

const validEpisode = {
  id: "episode-1",
  storyId: "story-1",
  title: "第一集",
  sequence: 1,
  beats: [
    {
      id: "line-beat",
      kind: "dialogue",
      line: {
        id: "line-1",
        speakerId: "speaker-1",
        speakerName: "角色一",
        hokkienText: "原文台詞",
        mandarinText: "華語意思",
        audioUrl: "/audio/line-1.mp3",
      },
    },
    { id: "ending", kind: "ending" },
  ],
  glossary: [],
};

describe("content validation", () => {
  it("accepts episode data that matches the content schema", () => {
    expect(validateEpisodeContent(validEpisode).valid).toBe(true);
  });

  it("rejects a Hokkien choice without audio", () => {
    const invalidEpisode = {
      ...validEpisode,
      beats: [
        {
          id: "choice",
          kind: "choice",
          options: [
            { id: "a", language: "hokkien", hokkienText: "台語選項", mandarinText: "意思", response: [] },
            { id: "b", language: "mandarin", mandarinText: "華語選項", response: [] },
          ],
        },
        { id: "ending", kind: "ending" },
      ],
    };
    expect(validateEpisodeContent(invalidEpisode).valid).toBe(false);
  });

  it("rejects dialogue references to missing glossary entries", () => {
    const invalidEpisode = structuredClone(validEpisode) as EpisodeContent;
    const firstBeat = invalidEpisode.beats[0];
    if (firstBeat?.kind !== "dialogue") throw new Error("測試資料格式錯誤");
    firstBeat.line.glossaryTermIds = ["missing-term"];
    const result = validateEpisodeContent(invalidEpisode);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors).toContain("/beats/0 找不到詞語說明：missing-term");
  });

  it("rejects catalog entries that refer to missing story or episode records", () => {
    const result = validateStoryCatalog({
      stories: [{ id: "story-1", title: "故事", summary: "簡介", format: "standalone", episodeIds: ["missing"], published: true }],
      episodes: [],
    });
    expect(result.valid).toBe(false);
  });
});
