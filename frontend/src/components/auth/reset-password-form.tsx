"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { confirmPasswordReset } from "firebase/auth";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthCard, AuthLink } from "@/components/auth/auth-card";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import {
  resetPasswordSchema,
  tokenSchema,
  type ResetPasswordValues,
} from "@/lib/auth/schemas";
import { firebaseConfigured, getFirebaseAuth } from "@/lib/firebase/client";

export function ResetPasswordForm({ oobCode }: { oobCode: string }) {
  const invalidLink = !tokenSchema.safeParse({ token: oobCode }).success;
  const [submitError, setSubmitError] = useState<string>();
  const [completed, setCompleted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: oobCode, newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(undefined);
    try {
      if (!firebaseConfigured())
        throw new Error("FIREBASE_CLIENT_NOT_CONFIGURED");
      await confirmPasswordReset(
        getFirebaseAuth(),
        values.token,
        values.newPassword,
      );
      setCompleted(true);
    } catch (cause) {
      const code = (cause as { code?: string } | null)?.code;
      setSubmitError(
        code === "auth/expired-action-code" ||
          code === "auth/invalid-action-code"
          ? "Liên kết đặt lại mật khẩu không còn hiệu lực. Vui lòng yêu cầu liên kết mới."
          : "Chưa thể đặt lại mật khẩu. Vui lòng thử lại.",
      );
    }
  });

  return (
    <AuthCard
      description="Tạo mật khẩu mới. Mọi phiên đăng nhập cũ sẽ bị thu hồi."
      footer={<AuthLink href="/login">Quay lại đăng nhập</AuthLink>}
      title="Đặt lại mật khẩu"
    >
      {completed ? (
        <div
          className="rounded-lg border border-success bg-green-50 p-4 text-sm text-green-800"
          role="status"
        >
          Mật khẩu đã được cập nhật. Bạn có thể đăng nhập lại.
        </div>
      ) : (
        <form className="space-y-5" noValidate onSubmit={onSubmit}>
          {invalidLink || errors.token || submitError ? (
            <div className="space-y-2">
              <p
                className="text-sm font-medium text-[color:var(--theme-accent)]"
                role="alert"
              >
                {invalidLink
                  ? "Liên kết đặt lại mật khẩu không hợp lệ."
                  : (errors.token?.message ?? submitError)}
              </p>
              <AuthLink href="/forgot-password">Yêu cầu liên kết mới</AuthLink>
            </div>
          ) : null}
          <FormField
            autoComplete="new-password"
            error={errors.newPassword?.message}
            hint="Dùng ít nhất 12 ký tự."
            label="Mật khẩu mới"
            type="password"
            {...register("newPassword")}
          />
          <FormField
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            label="Xác nhận mật khẩu mới"
            type="password"
            {...register("confirmPassword")}
          />
          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-5 animate-spin"
              />
            ) : null}
            {isSubmitting ? "Đang cập nhật…" : "Cập nhật mật khẩu"}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
