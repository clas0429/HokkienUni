import { describe, expect, it } from "vitest";
import type { EpisodeContent } from "./story-content";
import { advanceStory, createStoryRun, getCurrentBeat, getCurrentDialogueLine, getHeardLines } from "./story-flow";

const episode: EpisodeContent = {
  id: "episode-1",
  storyId: "story-1",
  title: "",
  sequence: 1,
  beats: [
    {
      id: "opening",
      kind: "dialogue",
      line: { id: "line-1", speakerId: "character-1", speakerName: "角色一", hokkienText: "原文台詞", mandarinText: "華語意思", audioUrl: "/audio/1.mp3" },
    },
    {
      id: "decision",
      kind: "choice",
      options: [
        { id: "hokkien-choice", language: "hokkien", hokkienText: "台語選項", mandarinText: "華語意思", audioUrl: "/audio/choice.mp3", response: [
          { id: "reply-1", speakerId: "character-2", speakerName: "角色二", hokkienText: "回應一", mandarinText: "回應一意思", audioUrl: "/audio/reply.mp3" },
        ] },
        { id: "mandarin-choice", language: "mandarin", mandarinText: "華語選項", response: [] },
      ],
    },
    { id: "end", kind: "ending" },
  ],
  glossary: [],
};

describe("story flow", () => {
  it("waits at dialogue until the player advances", () => {
    const initial = createStoryRun();
    expect(getCurrentDialogueLine(episode, initial)?.id).toBe("line-1");
    expect(advanceStory(episode, initial, { type: "continue" }).beatIndex).toBe(1);
  });

  it("does not advance a choice screen until a valid option is selected", () => {
    const choiceState = advanceStory(episode, createStoryRun(), { type: "continue" });
    expect(advanceStory(episode, choiceState, { type: "choose", choiceId: "missing" })).toBe(choiceState);
    expect(getCurrentBeat(episode, choiceState)?.kind).toBe("choice");
  });

  it("plays the selected response, then follows the shared main story", () => {
    const choiceState = advanceStory(episode, createStoryRun(), { type: "continue" });
    const selected = advanceStory(episode, choiceState, { type: "choose", choiceId: "hokkien-choice" });
    expect(getCurrentDialogueLine(episode, selected)?.id).toBe("choice-decision-hokkien-choice");

    const afterChoiceAudio = advanceStory(episode, selected, { type: "continue" });
    expect(getCurrentDialogueLine(episode, afterChoiceAudio)?.id).toBe("reply-1");
    const afterResponse = advanceStory(episode, afterChoiceAudio, { type: "continue" });
    expect(afterResponse.completed).toBe(true);
    expect(afterResponse.choiceHistory).toEqual([{ beatId: "decision", choiceId: "hokkien-choice" }]);
  });

  it("summarizes only Taiwanese lines heard on the selected route", () => {
    const dialogue = advanceStory(episode, createStoryRun(), { type: "continue" });
    const selected = advanceStory(episode, dialogue, { type: "choose", choiceId: "hokkien-choice" });

    expect(getHeardLines(episode, selected.choiceHistory).map((line) => line.hokkienText)).toEqual([
      "原文台詞",
      "台語選項",
      "回應一",
    ]);
  });

  it("completes only after the ending beat is advanced", () => {
    const endingState = { ...createStoryRun(), beatIndex: 2 };
    expect(advanceStory(episode, endingState, { type: "continue" }).completed).toBe(true);
  });

  it("allows choices without a response to continue without creating a branch", () => {
    const choiceState = advanceStory(episode, createStoryRun(), { type: "continue" });
    const next = advanceStory(episode, choiceState, { type: "choose", choiceId: "mandarin-choice" });
    expect(next.completed).toBe(true);
    expect(next.beatIndex).toBe(2);
  });
});
