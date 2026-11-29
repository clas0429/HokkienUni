export const PLAYBACK_SPEEDS = [0.5, 0.75, 1] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

export type PlayerSettings = {
  playbackSpeed: PlaybackSpeed;
  hasSeenControlsIntro: boolean;
};

export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
  playbackSpeed: 1,
  hasSeenControlsIntro: false,
};

export function isPlaybackSpeed(value: number): value is PlaybackSpeed {
  return PLAYBACK_SPEEDS.some((speed) => speed === value);
}
