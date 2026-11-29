"use client";

import { FirebaseError } from "firebase/app";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GuestEntryButton } from "@/features/onboarding/guest-entry-button";
import { getFirebaseAuth } from "@/lib/firebase/auth";

export function GoogleAccountControls({ inSettings = false }: { inSettings?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    auth.languageCode = "zh-TW";
    return onAuthStateChanged(auth, (account) => {
      setUser(account);
      setReady(true);
    });
  }, []);

  async function login() {
    setMessage(null);
    setPending(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(getFirebaseAuth(), provider);
    } catch (error) {
      const code = error instanceof FirebaseError ? error.code : "";
      if (code === "auth/popup-blocked") {
        setMessage("瀏覽器封鎖了登入視窗。允許彈出式視窗後再試一次。");
      } else if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setMessage("目前無法使用 Google 登入，請稍後重試或以訪客身分遊玩。");
      }
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    setMessage(null);
    setPending(true);
    try {
      await signOut(getFirebaseAuth());
      if (inSettings) router.replace("/");
    } catch {
      setMessage("目前無法登出，請再試一次。");
    } finally {
      setPending(false);
    }
  }

  if (inSettings && !user) return null;

  return user ? (
    <div className="google-account">
      <p className="account-label" role="status"><strong>已使用 Google 登入</strong> <span>{user.displayName ?? user.email}</span></p>
      <div className="entry-actions">
        {!inSettings && <Link className="primary-action" href="/stories" prefetch={false}>前往故事清單</Link>}
        <button className="secondary-action" type="button" onClick={logout} disabled={pending}>
          {pending ? "正在登出…" : "登出 Google 帳號"}
        </button>
      </div>
      <p className="setup-note">遊戲進度和收藏會保存在目前的瀏覽器。</p>
      {message && <p className="error-message" role="alert">{message}</p>}
    </div>
  ) : (
    <div className="google-entry">
      <GuestEntryButton />
      <button className="secondary-action" type="button" onClick={login} disabled={!ready || pending}>
        {pending ? "正在連線…" : "Google 登入"}
      </button>
      {message && <p className="error-message" role="alert">{message}</p>}
    </div>
  );
}
