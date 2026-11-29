import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createClient() {
  const config = getSupabaseConfig();
  if (!config) throw new Error("尚未設定登入服務。");
  return createBrowserClient(config.url, config.key);
}
