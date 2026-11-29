"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import {
  PLAYBACK_SPEEDS,
  isPlaybackSpeed,
  type PlaybackSpeed,
} from "@/domain/player-settings";
import { loadPlayerSettings, savePlaybackSpeed } from "@/storage/player-settings-store";
import { announceAudioStart, subscribeToAudioBus } from "@/features/audio/audio-bus";

export type AudioControlsHandle = {
  pause: () => boolean;
  resume: () => void;
  stop: () => void;
};

type AudioControlsProps = {
  audioUrl: string;
  autoPlay?: boolean;
  onEnded?: () => void;
};

export const AudioControls = forwardRef<AudioControlsHandle, AudioControlsProps>(function AudioControls(
  { audioUrl, autoPlay = false, onEnded },
  forwardedRef,
) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playerId = useId();
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadPlayerSettings()
      .then((settings) => {
        if (!cancelled) setSpeed(settings.playbackSpeed);
      })
      .catch(() => {
        if (!cancelled) setMessage("讀取播放設定失敗，暫以 1× 播放。");
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => subscribeToAudioBus(
    playerId,
    () => { audioRef.current?.pause(); setIsPlaying(false); },
    () => { audioRef.current?.pause(); setIsPlaying(false); },
  ), [playerId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setIsPlaying(false);
    setMessage(null);

    if (autoPlay) {
      announceAudioStart(playerId);
      void audio.play().then(() => setIsPlaying(true)).catch(() => {
        setMessage("語音尚未播放，請按「播放」試聽。");
      });
    }
  }, [audioUrl, autoPlay, playerId]);

  useImperativeHandle(forwardedRef, () => ({
    pause() {
      const audio = audioRef.current;
      const wasPlaying = Boolean(audio && !audio.paused);
      audio?.pause();
      return wasPlaying;
    },
    resume() {
      const audio = audioRef.current;
      if (audio) void audio.play().catch(() => setMessage("語音無法繼續播放，請按「播放」重試。"));
    },
    stop() {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    },
  }), []);

  async function playFromStart() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.playbackRate = speed;
    try {
      announceAudioStart(playerId);
      await audio.play();
      setIsPlaying(true);
      setMessage(null);
    } catch {
      setMessage("語音無法播放，請重試或繼續閱讀文字。");
    }
  }

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      announceAudioStart(playerId);
      await audio.play();
      setIsPlaying(true);
      setMessage(null);
    } catch {
      setMessage("語音無法播放，請重試或繼續閱讀文字。");
    }
  }

  async function changeSpeed(value: string) {
    const numericSpeed = Number(value);
    if (!isPlaybackSpeed(numericSpeed)) return;
    setSpeed(numericSpeed);
    if (audioRef.current) audioRef.current.playbackRate = numericSpeed;
    try {
      await savePlaybackSpeed(numericSpeed);
      setMessage(null);
    } catch {
      setMessage("播放速度已調整，但無法保存設定。");
    }
  }

  return (
    <div className="audio-controls">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        aria-label="閩南語語音"
        onEnded={() => { setIsPlaying(false); onEnded?.(); }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => { setIsPlaying(false); setMessage("語音無法播放，請重試或繼續閱讀文字。"); }}
      />
      <button type="button" onClick={togglePlayback} aria-label={isPlaying ? "暫停語音" : "播放語音"}>
        {isPlaying ? "暫停" : "播放"}
      </button>
      <button type="button" onClick={playFromStart}>重播</button>
      <button type="button" onClick={() => { audioRef.current?.pause(); if (audioRef.current) audioRef.current.currentTime = 0; setIsPlaying(false); }}>
        略過語音
      </button>
      <label>
        播放速度
        <select value={speed} onChange={(event) => { void changeSpeed(event.target.value); }}>
          {PLAYBACK_SPEEDS.map((option) => (
            <option key={option} value={option}>{option}×</option>
          ))}
        </select>
      </label>
      {message && <span className="audio-error" role="status">{message}</span>}
    </div>
  );
});
