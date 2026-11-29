import { GuestEntryButton } from "@/features/onboarding/guest-entry-button";
import { LoginButtons } from "@/features/auth/login-buttons";

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="welcome-card" aria-labelledby="welcome-title">
        <p className="eyebrow">聽故事・學閩南語</p>
        <h1 id="welcome-title">閩南語故事遊戲</h1>
        <p className="intro">用聽的、用看的，跟著故事慢慢熟悉閩南語。</p>
        <div className="entry-actions" aria-label="遊戲入口">
          <GuestEntryButton />
          {process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true" && <LoginButtons />}
        </div>
      </section>
    </main>
  );
}
