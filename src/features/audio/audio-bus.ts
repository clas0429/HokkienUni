const START_EVENT = "hokkien-story-game:audio-start";
const PAUSE_ALL_EVENT = "hokkien-story-game:audio-pause-all";

export function announceAudioStart(playerId: string): void {
  window.dispatchEvent(new CustomEvent(START_EVENT, { detail: { playerId } }));
}

export function pauseAllAudio(): void {
  window.dispatchEvent(new Event(PAUSE_ALL_EVENT));
}

export function subscribeToAudioBus(
  playerId: string,
  onOtherAudioStarted: () => void,
  onPauseAll: () => void,
): () => void {
  const onStart = (event: Event) => {
    const detail = (event as CustomEvent<{ playerId: string }>).detail;
    if (detail.playerId !== playerId) onOtherAudioStarted();
  };
  window.addEventListener(START_EVENT, onStart);
  window.addEventListener(PAUSE_ALL_EVENT, onPauseAll);
  return () => {
    window.removeEventListener(START_EVENT, onStart);
    window.removeEventListener(PAUSE_ALL_EVENT, onPauseAll);
  };
}
