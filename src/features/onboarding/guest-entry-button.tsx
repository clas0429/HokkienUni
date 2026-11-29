"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SiteIcon } from "@/components/site-icon";
import { getOrCreateGuestProfile } from "@/storage/guest-profile-store";

export function GuestEntryButton() {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function startAsGuest() {
    setIsStarting(true);
    setErrorMessage(null);

    try {
      await getOrCreateGuestProfile();
      router.push("/stories");
    } catch {
      setErrorMessage("目前無法讀取訪客資料，請重試或重新整理頁面。");
      setIsStarting(false);
    }
  }

  return (
    <div className="guest-entry">
      <button
        className="primary-action"
        type="button"
        onClick={startAsGuest}
        disabled={isStarting}
      >
        {isStarting ? "正在載入…" : "訪客遊玩"}
        <SiteIcon name="arrow" />
      </button>
      <p className="setup-note">訪客資料會保存在目前的瀏覽器。</p>
      {errorMessage && <p className="error-message" role="alert">{errorMessage}</p>}
    </div>
  );
}
