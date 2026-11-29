import { describe, expect, it, vi } from "vitest";
import { resolveGuestProfile, type GuestProfile } from "./guest-profile";

describe("resolveGuestProfile", () => {
  it("保留已存在的訪客資料，不覆蓋識別碼或建立時間", () => {
    const existing: GuestProfile = {
      id: "guest-existing",
      createdAt: "2026-01-02T03:04:05.000Z",
    };
    const createId = vi.fn(() => "guest-new");

    expect(resolveGuestProfile(existing, createId)).toBe(existing);
    expect(createId).not.toHaveBeenCalled();
  });

  it("首次遊玩時建立新的訪客識別碼與建立時間", () => {
    const now = new Date("2026-01-02T03:04:05.000Z");

    expect(resolveGuestProfile(undefined, () => "guest-new", () => now)).toEqual({
      id: "guest-new",
      createdAt: now.toISOString(),
    });
  });
});
