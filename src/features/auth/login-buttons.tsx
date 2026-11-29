"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export function LoginButtons({ showGoogle = true }: { showGoogle?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<"google" | "apple" | null>(null);

  async function login(provider: "google" | "apple") {
    setError(null);
    if (!getSupabaseConfig()) {
      setError("登入服務尚未設定，請先使用訪客遊玩。");
      return;
    }
    setLoading(provider);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/auth/callback?next=/stories` },
      });
      if (authError) throw authError;
    } catch {
      setLoading(null);
      setError("目前無法登入，請重試或繼續訪客遊玩。");
    }
  }

  return (
    <div className="login-actions">
      {showGoogle && (
        <button className="secondary-action" type="button" onClick={() => login("google")} disabled={loading !== null}>
          {loading === "google" ? "正在連線…" : "Google 登入"}
        </button>
      )}
      <button className="secondary-action" type="button" onClick={() => login("apple")} disabled={loading !== null}>
        {loading === "apple" ? "正在連線…" : "Apple 登入"}
      </button>
      {error && <p className="error-message" role="alert">{error}</p>}
    </div>
  );
}
