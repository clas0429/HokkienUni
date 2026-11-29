"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "@/domain/player-settings";
import { ControlInstructions } from "@/features/onboarding/instructions";
import { loadPlayerSettings, savePlaybackSpeed } from "@/storage/player-settings-store";

export function PlayerSettingsPanel() {
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [showInstructions, setShowInstructions] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    loadPlayerSettings().then((settings) => setSpeed(settings.playbackSpeed)).catch(() => {
      setStatus("無法讀取設定，請重新整理頁面。");
    });
  }, []);

  async function updateSpeed(value: string) {
    const nextSpeed = PLAYBACK_SPEEDS.find((option) => option === Number(value));
    if (nextSpeed === undefined) return;
    setSpeed(nextSpeed);
    try {
      await savePlaybackSpeed(nextSpeed);
      setStatus("播放速度已保存。");
    } catch {
      setStatus("無法保存播放速度，請重試。");
    }
  }

  return (
    <section className="settings-panel" aria-labelledby="settings-title">
      <Link className="back-link" href="/stories">回故事清單</Link>
      <p className="eyebrow">遊戲偏好</p>
      <h1 id="settings-title">設定</h1>
      <div className="setting-row">
        <label htmlFor="default-playback-speed">預設播放速度</label>
        <select id="default-playback-speed" value={speed} onChange={(event) => { void updateSpeed(event.target.value); }}>
          {PLAYBACK_SPEEDS.map((option) => <option key={option} value={option}>{option}×</option>)}
        </select>
      </div>
      <button className="secondary-action" type="button" onClick={() => setShowInstructions(true)}>
        重看操作說明
      </button>
      {status && <p role="status">{status}</p>}
      {showInstructions && (
        <div className="pause-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowInstructions(false);
        }}>
          <section className="pause-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-instructions-title">
            <h2 id="settings-instructions-title">操作說明</h2>
            <ControlInstructions />
            <button className="primary-action" type="button" onClick={() => setShowInstructions(false)}>關閉</button>
          </section>
        </div>
      )}
    </section>
  );
}
