import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CompleteProfileForm } from "@/components/auth/complete-profile-form";
import { getServerAuthState } from "@/lib/auth/server-session";
import { resolveDefaultWorkspace } from "@/lib/auth/role-workspaces";
import { safeLocalDestination } from "@/lib/auth/safe-destination";

export const metadata: Metadata = {
  title: "Hoàn thiện tài khoản",
  robots: { index: false, follow: false },
};

export default async function CompleteProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const authState = await getServerAuthState();
  const fallback = authState.user
    ? resolveDefaultWorkspace(
        authState.user.roles,
        authState.user.permissions ?? [],
      )
    : "/workspace";
  const destination = safeLocalDestination(next, fallback);
  const safeDestination = destination.startsWith("/complete-profile")
    ? fallback
    : destination;

  if (!authState.user) {
    const setupDestination = `/complete-profile?next=${encodeURIComponent(safeDestination)}`;
    redirect(`/login?next=${encodeURIComponent(setupDestination)}`);
  }
  if (!authState.user.accountSetup?.required) redirect(safeDestination);

  return (
    <CompleteProfileForm initialUser={authState.user} next={safeDestination} />
  );
}
