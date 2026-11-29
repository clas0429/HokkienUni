import type { DialogueLine, EpisodeContent, StoryBeat } from "@/domain/story-content";

export type StoryRunState = {
  beatIndex: number;
  selectedChoiceId?: string;
  responseLineIndex?: number;
  choiceHistory: Array<{ beatId: string; choiceId: string }>;
  completed: boolean;
};

export type StoryRunEvent =
  | { type: "continue" }
  | { type: "choose"; choiceId: string };

export function createStoryRun(): StoryRunState {
  return { beatIndex: 0, choiceHistory: [], completed: false };
}

export function getCurrentBeat(episode: EpisodeContent, state: StoryRunState): StoryBeat | undefined {
  if (state.completed) return undefined;
  return episode.beats[state.beatIndex];
}

export function getCurrentDialogueLine(
  episode: EpisodeContent,
  state: StoryRunState,
): DialogueLine | undefined {
  const beat = getCurrentBeat(episode, state);
  if (!beat) return undefined;
  if (beat.kind === "dialogue") return beat.line;
  if (beat.kind !== "choice" || !state.selectedChoiceId) return undefined;

  const choice = beat.options.find((option) => option.id === state.selectedChoiceId);
  if (!choice) return undefined;
  if (state.responseLineIndex === -1 && choice.language === "hokkien") {
    return {
      id: `choice-${beat.id}-${choice.id}`,
      speakerId: "player",
      speakerName: "玩家",
      hokkienText: choice.hokkienText,
      mandarinText: choice.mandarinText,
      audioUrl: choice.audioUrl,
    };
  }
  return choice.response[state.responseLineIndex ?? 0];
}

export function advanceStory(episode: EpisodeContent, state: StoryRunState, event: StoryRunEvent): StoryRunState {
  if (state.completed) return state;
  const beat = getCurrentBeat(episode, state);
  if (!beat) return { ...state, completed: true };

  if (event.type === "choose") {
    if (beat.kind !== "choice" || state.selectedChoiceId) return state;
    const choice = beat.options.find((option) => option.id === event.choiceId);
    if (!choice) return state;
    const responseLineIndex = choice.language === "hokkien" ? -1 : 0;
    if (choice.response.length === 0 && responseLineIndex === 0) {
      const next = moveToNextBeat(episode, state);
      return { ...next, choiceHistory: [...state.choiceHistory, { beatId: beat.id, choiceId: choice.id }] };
    }
    return {
      ...state,
      selectedChoiceId: choice.id,
      responseLineIndex,
      choiceHistory: [...state.choiceHistory, { beatId: beat.id, choiceId: choice.id }],
    };
  }

  if (beat.kind === "ending") return { ...state, completed: true };
  if (beat.kind === "dialogue") return moveToNextBeat(episode, state);

  if (!state.selectedChoiceId) return state;
  const choice = beat.options.find((option) => option.id === state.selectedChoiceId);
  if (!choice) return state;
  const responseIndex = state.responseLineIndex ?? 0;
  if (responseIndex === -1) {
    return choice.response.length > 0
      ? { ...state, responseLineIndex: 0 }
      : moveToNextBeat(episode, state);
  }
  if (responseIndex + 1 < choice.response.length) {
    return { ...state, responseLineIndex: responseIndex + 1 };
  }
  return moveToNextBeat(episode, state);
}

export function getHeardLines(
  episode: EpisodeContent,
  choiceHistory: StoryRunState["choiceHistory"],
): DialogueLine[] {
  const choices = new Map(choiceHistory.map(({ beatId, choiceId }) => [beatId, choiceId]));
  const lines: DialogueLine[] = [];

  for (const beat of episode.beats) {
    if (beat.kind === "ending") break;
    if (beat.kind === "dialogue") {
      lines.push(beat.line);
      continue;
    }

    const selectedId = choices.get(beat.id);
    const selected = beat.options.find((option) => option.id === selectedId);
    if (!selected) continue;
    if (selected.language === "hokkien") {
      lines.push({
        id: `choice-${beat.id}-${selected.id}`,
        speakerId: "player",
        speakerName: "玩家",
        hokkienText: selected.hokkienText,
        mandarinText: selected.mandarinText,
        audioUrl: selected.audioUrl,
      });
    }
    lines.push(...selected.response);
  }

  return lines;
}

function moveToNextBeat(episode: EpisodeContent, state: StoryRunState): StoryRunState {
  const beatIndex = state.beatIndex + 1;
  return {
    ...state,
    beatIndex,
    selectedChoiceId: undefined,
    responseLineIndex: undefined,
    completed: episode.beats[beatIndex]?.kind === "ending",
  };
}
