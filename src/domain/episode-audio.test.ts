import { describe, expect, it } from "vitest";
import { getEpisodeAudioUrls } from "./episode-audio";
import type { EpisodeContent } from "./story-content";

describe("getEpisodeAudioUrls", () => {
  it("collects unique dialogue, Hokkien choice, response, and glossary audio", () => {
    const episode: EpisodeContent = {
      id: "ep1", storyId: "story1", title: "第一集", sequence: 1,
      beats: [
        { id: "d1", kind: "dialogue", line: { id: "l1", speakerId: "a", speakerName: "甲", hokkienText: "原文", mandarinText: "翻譯", audioUrl: "/audio/a.mp3" } },
        { id: "c1", kind: "choice", options: [
          { id: "o1", language: "hokkien", hokkienText: "選項", mandarinText: "意思", audioUrl: "/audio/a.mp3", response: [{ id: "l2", speakerId: "b", speakerName: "乙", hokkienText: "回應", mandarinText: "翻譯", audioUrl: "/audio/b.mp3" }] },
          { id: "o2", language: "mandarin", mandarinText: "中文選項", response: [] },
        ] },
        { id: "end", kind: "ending" },
      ],
      glossary: [{ id: "g1", term: "詞", category: "idiom", literalMeaning: "字面", actualMeaning: "實際", usage: "情境", example: { hokkienText: "例", mandarinMeaning: "意思", audioUrl: "/audio/example.mp3" } }],
    };
    expect(getEpisodeAudioUrls(episode)).toEqual(["/audio/a.mp3", "/audio/b.mp3", "/audio/example.mp3"]);
  });
});
