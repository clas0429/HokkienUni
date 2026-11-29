import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { OfflineSupport } from "@/features/offline/offline-support";

export const metadata: Metadata = {
  title: { default: "HokkienUni｜閩南語故事遊戲", template: "%s｜HokkienUni" },
  description: "透過故事聆聽、閱讀與練習閩南語。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>
        <a className="skip-link" href="#main-content">跳至主要內容</a>
        <SiteHeader />
        <OfflineSupport />
        {children}
      </body>
    </html>
  );
}
