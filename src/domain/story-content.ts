export type StoryFormat = "standalone" | "serial";

export type StorySummary = {
  id: string;
  title: string;
  summary: string;
  format: StoryFormat;
  episodeIds: string[];
  published: boolean;
};

export type EpisodeSummary = {
  id: string;
  storyId: string;
  title: string;
  sequence: number;
  published: boolean;
};

export type DialogueLine = {
  id: string;
  speakerId: string;
  speakerName: string;
  hokkienText: string;
  mandarinText: string;
  audioUrl: string;
  glossaryTermIds?: string[];
};

export type HokkienChoice = {
  id: string;
  language: "hokkien";
  hokkienText: string;
  mandarinText: string;
  audioUrl: string;
  response: DialogueLine[];
};

export type MandarinChoice = {
  id: string;
  language: "mandarin";
  mandarinText: string;
  response: DialogueLine[];
};

export type StoryChoice = HokkienChoice | MandarinChoice;

export type DialogueBeat = {
  id: string;
  kind: "dialogue";
  line: DialogueLine;
};

export type ChoiceBeat = {
  id: string;
  kind: "choice";
  options: StoryChoice[];
};

export type EpisodeEndingBeat = {
  id: string;
  kind: "ending";
};

export type StoryBeat = DialogueBeat | ChoiceBeat | EpisodeEndingBeat;

export type GlossaryTerm = {
  id: string;
  term: string;
  category: "idiom" | "proverb" | "allusion";
  literalMeaning: string;
  actualMeaning: string;
  usage: string;
  example: {
    hokkienText: string;
    mandarinMeaning: string;
    audioUrl: string;
  };
  source?: string;
};

export type EpisodeContent = {
  id: string;
  storyId: string;
  title: string;
  sequence: number;
  beats: StoryBeat[];
  glossary: GlossaryTerm[];
};
