"use client";

import { useEffect, useSyncExternalStore } from "react";

function subscribeToConnectivity(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

function getConnectivity() {
  return navigator.onLine;
}

export function OfflineSupport() {
  const isOnline = useSyncExternalStore(subscribeToConnectivity, getConnectivity, () => true);
  useEffect(() => {
    if ("serviceWorker" in navigator && window.isSecureContext) {
      const basePath = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true"
        ? process.env.NEXT_PUBLIC_BASE_PATH || ""
        : "";
      void navigator.serviceWorker.register(`${basePath}/service-worker.js`).catch(() => undefined);
    }
  }, []);

  return isOnline ? null : (
    <p className="offline-notice" role="status">目前離線：已載入的故事可繼續遊玩，進度暫存在此裝置。</p>
  );
}
