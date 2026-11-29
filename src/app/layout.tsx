import type { Metadata } from "next";
import "./globals.css";
import { OfflineSupport } from "@/features/offline/offline-support";

export const metadata: Metadata = {
  title: "閩南語故事遊戲",
  description: "透過故事聆聽、閱讀與練習閩南語。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body><OfflineSupport />{children}</body>
    </html>
  );
}
