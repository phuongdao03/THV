import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { DashboardAuthGuard } from "@/components/auth/dashboard-auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { PageLoading } from "@/components/ui/page-loading";
import { accountSetupPath } from "@/lib/auth/account-setup";
import { safeLocalDestination } from "@/lib/auth/safe-destination";
import { getServerAuthState } from "@/lib/auth/server-session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

async function DashboardLayoutContent({ children }: { children: ReactNode }) {
  const authState = await getServerAuthState();
  if (authState.user?.accountSetup?.required) {
    const requestHeaders = await headers();
    const destination = safeLocalDestination(
      requestHeaders.get("x-thv-request-destination") ?? undefined,
      "/workspace",
    );
    redirect(accountSetupPath(destination));
  }
  if (!authState.user && !authState.hasRefreshCookie) {
    const requestHeaders = await headers();
    const destination = safeLocalDestination(
      requestHeaders.get("x-thv-request-destination") ?? undefined,
      "/workspace",
    );
    redirect(`/login?next=${encodeURIComponent(destination)}`);
  }
  return (
    <DashboardAuthGuard initialUser={authState.user}>
      <DashboardShell>{children}</DashboardShell>
    </DashboardAuthGuard>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
