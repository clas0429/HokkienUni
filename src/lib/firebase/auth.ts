import { getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";

function readConfig(value: string | undefined): FirebaseOptions | null {
  if (!value) return null;
  try {
    const config = JSON.parse(value) as FirebaseOptions | null;
    if (!config || !config.apiKey || !config.authDomain || !config.projectId || !config.appId) return null;
    return config;
  } catch {
    return null;
  }
}

const config = readConfig(process.env.NEXT_PUBLIC_FIREBASE_CONFIG);
const appName = "hokkienuni";

export const hasFirebaseAuth = config !== null;

export function getFirebaseAuth() {
  if (!config) throw new Error("Firebase Authentication is not configured.");
  const app = getApps().find(({ name }) => name === appName) ?? initializeApp(config, appName);
  return getAuth(app);
}
