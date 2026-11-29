import type { Metadata } from "next";
import { PlayerSettingsPanel } from "@/features/account/player-settings-panel";

export const metadata: Metadata = { title: "設定" };

export default function SettingsPage() {
  return (
    <main className="page-shell" id="main-content" tabIndex={-1}>
      <PlayerSettingsPanel />
    </main>
  );
}
