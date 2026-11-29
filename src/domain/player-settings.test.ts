import { describe, expect, it } from "vitest";
import { DEFAULT_PLAYER_SETTINGS, isPlaybackSpeed } from "./player-settings";

describe("player settings", () => {
  it("uses the defined default playback speed and first-play state", () => {
    expect(DEFAULT_PLAYER_SETTINGS).toEqual({ playbackSpeed: 1, hasSeenControlsIntro: false });
  });

  it("accepts only the defined playback speeds", () => {
    expect([0.5, 0.75, 1].every(isPlaybackSpeed)).toBe(true);
    expect(isPlaybackSpeed(1.25)).toBe(false);
  });
});
