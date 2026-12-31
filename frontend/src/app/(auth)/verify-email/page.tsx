import type { Metadata } from "next";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { safeLocalDestination } from "@/lib/auth/safe-destination";

export const metadata: Metadata = { title: "Xác minh email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; next?: string | string[] }>;
}) {
  const { token = "", next } = await searchParams;
  const destination = safeLocalDestination(
    typeof next === "string" ? next : undefined,
    "",
  );
  const loginHref = destination
    ? `/login?next=${encodeURIComponent(destination)}`
    : "/login";
  return <VerifyEmailForm token={token} loginHref={loginHref} />;
}
