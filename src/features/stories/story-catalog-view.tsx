"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { SiteIcon } from "@/components/site-icon";
import { getEpisodeAvailability } from "@/domain/story-unlock";
import type { EpisodeSummary, StorySummary } from "@/domain/story-content";
import { loadProgressIndex, type SavedEpisodeProgress } from "@/storage/progress-store";

type StoryCatalogViewProps = {
  stories: StorySummary[];
  episodes: EpisodeSummary[];
};

export function StoryCatalogView({ stories, episodes }: StoryCatalogViewProps) {
  const [progress, setProgress] = useState<SavedEpisodeProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadProgressIndex().then((items) => {
      if (!cancelled) setProgress(items.filter((item) => item.mode === "main"));
    }).catch(() => {
      if (!cancelled) setLoadError(true);
    }).finally(() => {
      if (!cancelled) setIsLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const completedEpisodeIds = new Set(progress.filter((item) => item.run.completed).map((item) => item.episodeId));
  const publishedStories = stories.filter((story) => story.published);

  return (
    <div className="catalog-content">
      {isLoading && <p className="loading-state" role="status">正在讀取遊戲進度…</p>}
      {loadError && <p className="error-message" role="alert">無法讀取本機進度，請重新整理頁面。</p>}
      {!isLoading && !loadError && publishedStories.length === 0 && (
        <EmptyState icon="book" title="目前沒有可遊玩的故事" description="新故事發布後，會在這裡顯示。" />
      )}
      {publishedStories.map((story) => {
        const storyEpisodes = episodes
          .filter((episode) => episode.storyId === story.id && episode.published)
          .sort((left, right) => left.sequence - right.sequence);

        return (
          <article className="story-card" key={story.id}>
            <div className="story-card-heading">
              <span className="feature-icon"><SiteIcon name="book" /></span>
              <div><h2>{story.title}</h2><p>{story.summary}</p></div>
            </div>
            <ul className="episode-list">
              {storyEpisodes.map((episode) => {
                const availability = getEpisodeAvailability(story, episode, episodes, completedEpisodeIds);
                const saved = progress.find((item) => item.episodeId === episode.id);
                const href = `/stories/${story.id}/${episode.id}`;

                return (
                  <li key={episode.id}>
                    <span>{episode.title}</span>
                    {availability === "locked" ? (
                      <span className="locked-label">完成前一集後解鎖</span>
                    ) : saved?.run.completed ? (
                      <Link className="catalog-action" href={`${href}?mode=replay`}>重玩</Link>
                    ) : (
                      <Link className="catalog-action" href={href}>
                        {saved ? "繼續遊玩" : "開始遊玩"}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
