import {
  DEFAULT_PLAYER_SETTINGS,
  isPlaybackSpeed,
  type PlaybackSpeed,
  type PlayerSettings,
} from "@/domain/player-settings";
import { readStoredValue, writeStoredValue } from "@/storage/player-database";

const SETTINGS_KEY = "player-settings";

export async function loadPlayerSettings(): Promise<PlayerSettings> {
  const settings = await readStoredValue<Partial<PlayerSettings>>(SETTINGS_KEY);
  const playbackSpeed = settings?.playbackSpeed;

  return {
    playbackSpeed: typeof playbackSpeed === "number" && isPlaybackSpeed(playbackSpeed)
      ? playbackSpeed
      : DEFAULT_PLAYER_SETTINGS.playbackSpeed,
    hasSeenControlsIntro: settings?.hasSeenControlsIntro ?? DEFAULT_PLAYER_SETTINGS.hasSeenControlsIntro,
  };
}

export async function savePlaybackSpeed(playbackSpeed: PlaybackSpeed): Promise<void> {
  const current = await loadPlayerSettings();
  await writeStoredValue(SETTINGS_KEY, { ...current, playbackSpeed });
}

export async function markControlsIntroSeen(): Promise<void> {
  const current = await loadPlayerSettings();
  await writeStoredValue(SETTINGS_KEY, { ...current, hasSeenControlsIntro: true });
}
