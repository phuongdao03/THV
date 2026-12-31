"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AuthCard, AuthLink } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { startNavigationFeedback } from "@/components/ui/navigation-loading";
import { ApiError, authApi } from "@/lib/api/client";
import { firebaseConfigured, getFirebaseAuth } from "@/lib/firebase/client";

export function StaffInvitationForm({
  token,
  employee = false,
}: {
  token?: string;
  employee?: boolean;
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const validToken = typeof token === "string" && token.length >= 32;

  const invitationHelp = employee
    ? "Hãy liên hệ bộ phận nhân sự để nhận lời mời mới."
    : "Hãy yêu cầu người quản trị gửi lời mời mới.";

  async function acceptInvitation() {
    if (!validToken) return;
    setIsSubmitting(true);
    setError(undefined);
    try {
      if (!firebaseConfigured())
        throw new Error("Dịch vụ xác minh tài khoản chưa sẵn sàng");
      const credential = await signInWithPopup(
        getFirebaseAuth(),
        new GoogleAuthProvider(),
      );
      const idToken = await credential.user.getIdToken(true);
      if (employee) {
        await authApi.acceptEmployeeInvitation(token, idToken);
      } else {
        await authApi.acceptStaffInvitation(token, idToken);
      }
      startNavigationFeedback();
      router.replace("/login?invitation=accepted&next=%2Faccount");
    } catch (cause) {
      setError(
        cause instanceof ApiError && cause.code === "STAFF_INVITATION_INVALID"
          ? `Hãy kiểm tra lại email nhận lời mời. Nếu đã kích hoạt tài khoản, hãy đăng nhập. Liên kết có thể đã hết hạn hoặc đã được sử dụng. ${invitationHelp}`
          : "Không thể xác nhận lời mời. Hãy dùng đúng email đã nhận thư và thử lại.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      description="Xác nhận danh tính bằng đúng email đã nhận lời mời để bắt đầu công việc."
      footer={<AuthLink href="/login">Quay lại đăng nhập</AuthLink>}
      title={
        employee
          ? "Kích hoạt tài khoản nhân viên"
          : "Tham gia đội ngũ Tinh Hoa Việt"
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 size-5 text-[color:var(--theme-accent)]"
            />
            <div>
              <p className="text-sm font-semibold text-[color:var(--theme-accent)]">
                Lời mời được bảo vệ
              </p>
              <p className="mt-1 text-xs leading-5 text-[color:var(--theme-muted)]">
                Liên kết chỉ dùng một lần. Tài khoản chỉ được kích hoạt khi
                email đăng nhập trùng với địa chỉ người quản trị đã mời. Sau khi
                đăng nhập, hãy điền họ tên và số điện thoại trong hồ sơ cá nhân.
              </p>
            </div>
          </div>
        </div>
        {!validToken || error ? (
          <p
            className="rounded-lg border border-[var(--theme-border)] p-3 text-sm text-[color:var(--theme-accent)]"
            role="alert"
          >
            {validToken
              ? error
              : `Liên kết lời mời không hợp lệ. ${invitationHelp}`}
          </p>
        ) : null}
        <Button
          className="w-full"
          disabled={!validToken || isSubmitting}
          onClick={acceptInvitation}
          type="button"
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          ) : null}
          {isSubmitting
            ? "Đang xác minh…"
            : "Xác minh email và kích hoạt tài khoản"}
        </Button>
      </div>
    </AuthCard>
  );
}
