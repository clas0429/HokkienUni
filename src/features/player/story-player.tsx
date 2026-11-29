"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/modal";
import type { EpisodeContent, GlossaryTerm, StoryChoice } from "@/domain/story-content";
import {
  advanceStory,
  createStoryRun,
  getCurrentBeat,
  getCurrentDialogueLine,
  getHeardLines,
  type StoryRunState,
} from "@/domain/story-flow";
import { AudioControls, type AudioControlsHandle } from "@/features/audio/audio-controls";
import { DEFAULT_PLAYER_SETTINGS } from "@/domain/player-settings";
import { loadPlayerSettings, markControlsIntroSeen } from "@/storage/player-settings-store";
import { loadEpisodeProgress, saveEpisodeProgress, type StoryRunMode } from "@/storage/progress-store";
import { ControlInstructions } from "@/features/onboarding/instructions";
import { FavoriteButton } from "@/features/favorites/favorite-button";
import { GlossaryDialog, GlossaryTrigger } from "@/features/glossary/glossary-dialog";
import { pauseAllAudio } from "@/features/audio/audio-bus";
import { ReportDialog } from "@/features/reports/report-dialog";
import { cacheEpisodeAudio } from "@/features/offline/cache-episode-audio";

export function StoryPlayer({ episode, mode, storyTitle }: { episode: EpisodeContent; mode: StoryRunMode; storyTitle: string }) {
  const router = useRouter();
  const audioRef = useRef<AudioControlsHandle>(null);
  const [run, setRun] = useState<StoryRunState>(createStoryRun);
  const [isReady, setIsReady] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [shouldSave, setShouldSave] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error" | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [previewChoiceId, setPreviewChoiceId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [resumeAudioOnClose, setResumeAudioOnClose] = useState(false);
  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[] | null>(null);
  const [reportLineId, setReportLineId] = useState<string | null>(null);
  const [audioCacheStatus, setAudioCacheStatus] = useState<"loading" | "ready" | "partial">("loading");

  useEffect(() => {
    let cancelled = false;
    void cacheEpisodeAudio(episode).then((result) => {
      if (!cancelled) setAudioCacheStatus(result.failed === 0 ? "ready" : "partial");
    }).catch(() => {
      if (!cancelled) setAudioCacheStatus("partial");
    });
    return () => { cancelled = true; };
  }, [episode]);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      loadEpisodeProgress(episode.storyId, episode.id, mode),
      loadPlayerSettings(),
    ]).then(([progressResult, settingsResult]) => {
      if (cancelled) return;
      if (progressResult.status === "fulfilled" && progressResult.value && !progressResult.value.run.completed) {
        setRun(progressResult.value.run);
      } else if (progressResult.status === "rejected") {
        setSaveStatus("error");
      }
      const settings = settingsResult.status === "fulfilled"
        ? settingsResult.value
        : DEFAULT_PLAYER_SETTINGS;
      setShowIntro(mode === "main" && !settings.hasSeenControlsIntro);
      setIsReady(true);
    });
    return () => { cancelled = true; };
  }, [episode.id, episode.storyId, mode]);

  useEffect(() => {
    if (!isReady || !shouldSave) return;
    const snapshot = run;
    saveQueue.current = saveQueue.current
      .then(() => saveEpisodeProgress(episode.storyId, episode.id, mode, snapshot))
      .then(() => setSaveStatus("saved"))
      .catch(() => setSaveStatus("error"));
  }, [episode.id, episode.storyId, isReady, mode, run, shouldSave]);

  const currentBeat = getCurrentBeat(episode, run);
  const currentLine = getCurrentDialogueLine(episode, run);
  const choiceBeat = currentBeat?.kind === "choice" && !run.selectedChoiceId ? currentBeat : undefined;
  const selectedOption = choiceBeat?.options.find((option) => option.id === selectedOptionId) ?? choiceBeat?.options[0];
  const selectedPreview = choiceBeat?.options.find((option) => `${choiceBeat.id}:${option.id}` === previewChoiceId);
  const heardLines = useMemo(() => getHeardLines(episode, run.choiceHistory), [episode, run.choiceHistory]);

  const continueStory = useCallback(() => {
    audioRef.current?.stop();
    setPreviewChoiceId(null);
    setSaveStatus("saving");
    setRun((previous) => advanceStory(episode, previous, { type: "continue" }));
    setShouldSave(true);
  }, [episode]);

  const chooseOption = useCallback((choice: StoryChoice) => {
    audioRef.current?.stop();
    setPreviewChoiceId(null);
    setSaveStatus("saving");
    setRun((previous) => advanceStory(episode, previous, { type: "choose", choiceId: choice.id }));
    setShouldSave(true);
  }, [episode]);

  const openPauseMenu = useCallback(() => {
    setResumeAudioOnClose(audioRef.current?.pause() ?? false);
    setIsPaused(true);
  }, []);

  const closePauseMenu = useCallback(() => {
    setIsPaused(false);
    if (resumeAudioOnClose) audioRef.current?.resume();
  }, [resumeAudioOnClose]);

  const dismissIntro = useCallback(() => {
    setShowIntro(false);
    void markControlsIntroSeen().catch(() => setSaveStatus("error"));
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isPaused || glossaryTerms || reportLineId || run.completed) return;
      const target = event.target instanceof Element ? event.target : null;
      const control = target?.closest("button, a, input, textarea, select, summary, [contenteditable='true']");
      const isChoiceControl = control?.classList.contains("choice-option");

      if (showIntro) {
        if (event.key === "Escape" || (!control && (event.key === "Enter" || event.key === " "))) {
          event.preventDefault();
          dismissIntro();
        }
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        openPauseMenu();
        return;
      }

      if (control && (!isChoiceControl || event.key === "Enter" || event.key === " ")) return;

      if (choiceBeat) {
        const currentIndex = Math.max(0, choiceBeat.options.findIndex((option) => option.id === selectedOption?.id));
        if (event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowLeft") {
          event.preventDefault();
          const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
          const nextIndex = (currentIndex + direction + choiceBeat.options.length) % choiceBeat.options.length;
          setSelectedOptionId(choiceBeat.options[nextIndex].id);
          control?.closest(".choice-list")?.querySelectorAll<HTMLButtonElement>(".choice-option")[nextIndex]?.focus();
          return;
        }
        if (event.key.toLowerCase() === "r") {
          const selected = choiceBeat.options[currentIndex];
          if (selected.language === "hokkien") {
            event.preventDefault();
            setPreviewChoiceId(`${choiceBeat.id}:${selected.id}`);
          }
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          const selected = choiceBeat.options[currentIndex];
          if (selected) {
            event.preventDefault();
            chooseOption(selected);
          }
        }
        return;
      }

      if (currentLine && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        continueStory();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choiceBeat, chooseOption, continueStory, currentLine, dismissIntro, glossaryTerms, isPaused, openPauseMenu, reportLineId, run.completed, selectedOption, showIntro]);

  if (!isReady) {
    return <p className="loading-state player-panel" role="status">正在載入故事與遊戲進度…</p>;
  }

  if (showIntro) {
    return (
      <section className="instruction-card" aria-labelledby="instruction-title">
        <p className="eyebrow">開始故事前</p>
        <h1 id="instruction-title">操作說明</h1>
        <ControlInstructions />
        <div className="entry-actions">
          <button className="primary-action" type="button" onClick={dismissIntro}>開始故事</button>
          <button className="secondary-action" type="button" onClick={dismissIntro}>略過說明</button>
        </div>
      </section>
    );
  }

  if (run.completed) {
    return (
      <section className="player-panel" aria-labelledby="episode-complete-title">
        <p className="eyebrow">{episode.title}</p>
        <h1 id="episode-complete-title">本集完成</h1>
        <p className="intro">本次聽到的閩南語台詞</p>
        {saveStatus === "saving" && <p role="status">正在保存進度…</p>}
        {saveStatus === "saved" && <p className="save-status" role="status">進度已保存在此裝置。</p>}
        {saveStatus === "error" && <p className="error-message" role="alert">進度保存失敗，請保持這個頁面並重試。</p>}
        {audioCacheStatus === "loading" && <p className="offline-cache-status" role="status">正在準備本集離線語音…</p>}
        {audioCacheStatus === "ready" && <p className="offline-cache-status" role="status">本集語音已準備好，可離線播放。</p>}
        {audioCacheStatus === "partial" && <p className="error-message" role="status">部分語音無法快取，請保持連線遊玩。</p>}
        <div className="heard-lines">
          {heardLines.map((line) => (
            <article className="heard-line" key={line.id}>
              <p className="hokkien-line">{line.hokkienText}</p>
              <p className="mandarin-line">{line.mandarinText}</p>
              <AudioControls audioUrl={line.audioUrl} />
              <div className="favorite-actions">
                <FavoriteButton line={{
                  storyId: episode.storyId,
                  storyTitle,
                  episodeId: episode.id,
                  episodeTitle: episode.title,
                  lineId: line.id,
                  speakerName: line.speakerName,
                  hokkienText: line.hokkienText,
                  mandarinText: line.mandarinText,
                  audioUrl: line.audioUrl,
                  glossary: episode.glossary.filter((term) => line.glossaryTermIds?.includes(term.id)),
                }} />
                <GlossaryTrigger
                  terms={episode.glossary.filter((term) => line.glossaryTermIds?.includes(term.id))}
                  onClick={() => {
                    pauseAllAudio();
                    setGlossaryTerms(episode.glossary.filter((term) => line.glossaryTermIds?.includes(term.id)));
                  }}
                />
                {process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true" && (
                  <button className="glossary-trigger" type="button" onClick={() => setReportLineId(line.id)}>回報問題</button>
                )}
              </div>
            </article>
          ))}
        </div>
        <button className="secondary-action" type="button" onClick={() => router.push("/stories")}>
          回到故事清單
        </button>
        {glossaryTerms && <GlossaryDialog terms={glossaryTerms} onClose={() => setGlossaryTerms(null)} />}
        {reportLineId && <ReportDialog context={{ storyId: episode.storyId, episodeId: episode.id, lineId: reportLineId }} onClose={() => setReportLineId(null)} />}
      </section>
    );
  }

  return (
    <section className="player-panel" aria-label="故事播放">
      <header className="player-header">
        <div>
          <p className="eyebrow">{storyTitle}</p>
          <h1>{episode.title}</h1>
        </div>
        <button className="secondary-action" type="button" onClick={openPauseMenu}>暫停（Esc）</button>
      </header>
      {saveStatus === "saving" && <p className="save-status" role="status">正在保存進度…</p>}
      {saveStatus === "saved" && <p className="save-status" role="status">進度已保存在此裝置。</p>}
      {saveStatus === "error" && <p className="error-message" role="alert">進度保存失敗，請保持這個頁面並重試。</p>}
      {audioCacheStatus === "loading" && <p className="offline-cache-status" role="status">正在準備本集離線語音…</p>}
      {audioCacheStatus === "ready" && <p className="offline-cache-status" role="status">本集語音已準備好，可離線播放。</p>}
      {audioCacheStatus === "partial" && <p className="error-message" role="status">部分語音無法快取，請保持連線遊玩。</p>}

      {currentLine && (
        <article className="dialogue-card" aria-live="polite">
          <p className="speaker-name">{currentLine.speakerName}</p>
          <p className="hokkien-line">{currentLine.hokkienText}</p>
          <p className="mandarin-line">{currentLine.mandarinText}</p>
          <AudioControls key={currentLine.id} ref={audioRef} audioUrl={currentLine.audioUrl} autoPlay />
          <div className="favorite-actions">
            <FavoriteButton line={{
              storyId: episode.storyId,
              storyTitle,
              episodeId: episode.id,
              episodeTitle: episode.title,
              lineId: currentLine.id,
              speakerName: currentLine.speakerName,
              hokkienText: currentLine.hokkienText,
              mandarinText: currentLine.mandarinText,
              audioUrl: currentLine.audioUrl,
              glossary: episode.glossary.filter((term) => currentLine.glossaryTermIds?.includes(term.id)),
            }} />
            <GlossaryTrigger
              terms={episode.glossary.filter((term) => currentLine.glossaryTermIds?.includes(term.id))}
              onClick={() => {
                pauseAllAudio();
                setGlossaryTerms(episode.glossary.filter((term) => currentLine.glossaryTermIds?.includes(term.id)));
              }}
            />
            {process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true" && (
              <button className="glossary-trigger" type="button" onClick={() => setReportLineId(currentLine.id)}>回報問題</button>
            )}
          </div>
          <button className="primary-action continue-action" type="button" onClick={continueStory}>
            繼續（Enter／空白鍵）
          </button>
        </article>
      )}

      {choiceBeat && (
        <div className="choice-panel" aria-labelledby="choice-title">
          <h2 id="choice-title">選擇回應</h2>
          <p className="choice-help">方向鍵切換，按 Enter 選擇；按 R 試聽選中的台語選項。</p>
          <div className="choice-list">
            {choiceBeat.options.map((choice) => (
              <div className="choice-row" key={choice.id}>
                <button
                  className="choice-option"
                  type="button"
                  aria-pressed={selectedOption?.id === choice.id}
                  onFocus={() => setSelectedOptionId(choice.id)}
                  onClick={() => chooseOption(choice)}
                >
                  {choice.language === "hokkien" ? (
                    <><span className="hokkien-line">{choice.hokkienText}</span><span className="mandarin-line">{choice.mandarinText}</span></>
                  ) : <span className="mandarin-line">{choice.mandarinText}</span>}
                </button>
                {choice.language === "hokkien" && (
                  <button
                    className="preview-action"
                    type="button"
                    aria-label={`試聽選項：${choice.hokkienText}`}
                    onClick={() => { setSelectedOptionId(choice.id); setPreviewChoiceId(`${choiceBeat.id}:${choice.id}`); }}
                  >
                    試聽
                  </button>
                )}
              </div>
            ))}
          </div>
          {selectedPreview?.language === "hokkien" && (
            <AudioControls key={selectedPreview.id} ref={audioRef} audioUrl={selectedPreview.audioUrl} autoPlay />
          )}
        </div>
      )}

      {isPaused && (
        <Modal titleId="pause-title" onDismiss={closePauseMenu}>
          <h2 id="pause-title">遊戲暫停中</h2>
          <button className="primary-action" type="button" onClick={closePauseMenu}>繼續遊戲</button>
          <button className="secondary-action" type="button" onClick={() => router.push("/settings")}>設定</button>
          <button className="secondary-action" type="button" onClick={() => router.push("/stories")}>返回故事清單</button>
        </Modal>
      )}
      {glossaryTerms && <GlossaryDialog terms={glossaryTerms} onClose={() => setGlossaryTerms(null)} />}
      {reportLineId && <ReportDialog context={{ storyId: episode.storyId, episodeId: episode.id, lineId: reportLineId }} onClose={() => setReportLineId(null)} />}
    </section>
  );
}
