import Image from "next/image";
import { SiteIcon } from "@/components/site-icon";
import { GuestEntryButton } from "@/features/onboarding/guest-entry-button";
import { LoginButtons } from "@/features/auth/login-buttons";
import { GoogleAccountControls } from "@/features/auth/google-account-controls";
import { hasFirebaseAuth } from "@/lib/firebase/auth";
import storyCover from "./story-cover.webp";

const activities = [
  { icon: "sound", title: "聽閩南語", detail: "隨時重播台詞，按自己的步調調整語速。" },
  { icon: "conversation", title: "選擇回應", detail: "聽完對話後選擇怎麼回答，繼續故事。" },
  { icon: "bookmark", title: "收藏好句", detail: "留下喜歡的台詞，日後再聽、再練習。" },
] as const;

export default function HomePage() {
  return (
    <main className="page-shell home-page" id="main-content" tabIndex={-1}>
      <section className="home-hero" aria-labelledby="welcome-title">
        <div className="hero-copy">
          <p className="eyebrow"><SiteIcon name="sound" />互動式閩南語學習</p>
          <h1 id="welcome-title">聽故事，<br /><em>學閩南語</em></h1>
          <p className="intro">跟著故事聽閩南語、看華語對照，再選一句回應。從一段對話開始，慢慢熟悉日常用語。</p>
          <div className="entry-actions">
            {hasFirebaseAuth ? <GoogleAccountControls /> : <GuestEntryButton />}
            {process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true" && <LoginButtons showGoogle={!hasFirebaseAuth} />}
          </div>
        </div>
        <div className="hero-art">
          <Image src={storyCover} alt="" unoptimized fetchPriority="high" loading="eager" />
        </div>
      </section>
      <ul className="home-activities" aria-label="遊戲玩法">
        {activities.map(({ icon, title, detail }) => (
          <li key={icon}>
            <span className="feature-icon"><SiteIcon name={icon} /></span>
            <div><h2>{title}</h2><p>{detail}</p></div>
          </li>
        ))}
      </ul>
    </main>
  );
}
