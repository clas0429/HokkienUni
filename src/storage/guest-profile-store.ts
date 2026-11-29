import { resolveGuestProfile, type GuestProfile } from "@/domain/guest-profile";
import { getOrCreateStoredValue } from "@/storage/player-database";

const GUEST_PROFILE_KEY = "guest-profile";

export async function getOrCreateGuestProfile(): Promise<GuestProfile> {
  return getOrCreateStoredValue(GUEST_PROFILE_KEY, () =>
    resolveGuestProfile(undefined, () => crypto.randomUUID()),
  );
}
