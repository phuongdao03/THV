import { safeLocalDestination } from "@/lib/auth/safe-destination";

export function accountSetupPath(next?: string): string {
  const destination = safeLocalDestination(next, "/workspace");
  const safeNext = destination.startsWith("/complete-profile")
    ? "/workspace"
    : destination;
  return `/complete-profile?next=${encodeURIComponent(safeNext)}`;
}
