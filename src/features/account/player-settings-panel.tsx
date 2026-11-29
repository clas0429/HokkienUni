"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/modal";
import { SiteIcon } from "@/components/site-icon";
import { GoogleAccountControls } from "@/features/auth/google-account-controls";
import { hasFirebaseAuth } from "@/lib/firebase/auth";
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
    <section className="library-page" aria-labelledby="settings-title">
      <header className="page-heading">
        <h1 id="settings-title">設定</h1>
        <p>依照自己的步調調整語音，或重看遊戲操作。</p>
      </header>
      <div className="settings-panel">
        <div className="setting-row">
          <span className="feature-icon"><SiteIcon name="sound" /></span>
          <div className="setting-copy">
            <label htmlFor="default-playback-speed">預設播放速度</label>
            <p>適用於故事與收藏台詞的語音。</p>
            {status && <p className="setting-status" role="status">{status}</p>}
          </div>
          <select id="default-playback-speed" value={speed} onChange={(event) => { void updateSpeed(event.target.value); }}>
            {PLAYBACK_SPEEDS.map((option) => <option key={option} value={option}>{option}×</option>)}
          </select>
        </div>
        <div className="setting-row">
          <span className="feature-icon"><SiteIcon name="book" /></span>
          <div className="setting-copy"><h2>操作說明</h2><p>查看推進對話、選擇回應與暫停的快捷鍵。</p></div>
          <button className="secondary-action" type="button" onClick={() => setShowInstructions(true)}>重看操作說明</button>
        </div>
      </div>
      {hasFirebaseAuth && <GoogleAccountControls inSettings />}
      {showInstructions && (
        <Modal titleId="settings-instructions-title" onDismiss={() => setShowInstructions(false)}>
          <h2 id="settings-instructions-title">操作說明</h2>
          <ControlInstructions />
          <button className="primary-action" type="button" onClick={() => setShowInstructions(false)}>關閉</button>
        </Modal>
      )}
    </section>
  );
}
