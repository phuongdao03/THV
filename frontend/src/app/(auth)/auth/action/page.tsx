import type { Metadata } from "next";

import { FirebaseEmailAction } from "@/components/auth/firebase-email-action";

export const metadata: Metadata = { title: "Xác minh tài khoản" };

export default async function FirebaseEmailActionPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    mode?: string | string[];
    oobCode?: string | string[];
  }>;
}) {
  const query = await searchParams;
  return (
    <FirebaseEmailAction
      next={typeof query.next === "string" ? query.next : undefined}
      mode={typeof query.mode === "string" ? query.mode : ""}
      oobCode={typeof query.oobCode === "string" ? query.oobCode : ""}
    />
  );
}
