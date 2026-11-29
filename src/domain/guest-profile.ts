export type GuestProfile = {
  id: string;
  createdAt: string;
};

export function resolveGuestProfile(
  current: GuestProfile | undefined,
  createId: () => string,
  now: () => Date = () => new Date(),
): GuestProfile {
  if (current) return current;

  return {
    id: createId(),
    createdAt: now().toISOString(),
  };
}
