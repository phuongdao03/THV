"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Check, LoaderCircle, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AuthCard } from "@/components/auth/auth-card";
import { FormField } from "@/components/auth/form-field";
import { LogoutButton } from "@/components/auth/logout-button";
import { Button } from "@/components/ui/button";
import { ApiError, authApi, communityMemberApi } from "@/lib/api/client";
import type { AuthUser } from "@/lib/api/types";
import { resolveDefaultWorkspace } from "@/lib/auth/role-workspaces";
import { safeLocalDestination } from "@/lib/auth/safe-destination";
import { broadcastAuthSessionChange } from "@/lib/auth/session-sync";
import { usernameSchema } from "@/lib/auth/username";

const setupSchema = (usernameRequired: boolean, passwordRequired: boolean) =>
  z
    .object({
      username: z.string().optional(),
      password: z.string().optional(),
      confirmPassword: z.string().optional(),
    })
    .superRefine((values, context) => {
      if (usernameRequired) {
        const result = usernameSchema.safeParse(values.username ?? "");
        if (!result.success) {
          context.addIssue({
            code: "custom",
            path: ["username"],
            message: result.error.issues[0]?.message ?? "Username chưa hợp lệ.",
          });
        }
      }
      if (passwordRequired) {
        if ((values.password ?? "").length < 12) {
          context.addIssue({
            code: "custom",
            path: ["password"],
            message: "Mật khẩu phải có ít nhất 12 ký tự.",
          });
        } else if ((values.password ?? "").length > 128) {
          context.addIssue({
            code: "custom",
            path: ["password"],
            message: "Mật khẩu không được vượt quá 128 ký tự.",
          });
        }
        if (!values.confirmPassword) {
          context.addIssue({
            code: "custom",
            path: ["confirmPassword"],
            message: "Vui lòng xác nhận mật khẩu.",
          });
        } else if (values.password !== values.confirmPassword) {
          context.addIssue({
            code: "custom",
            path: ["confirmPassword"],
            message: "Mật khẩu xác nhận không khớp.",
          });
        }
      }
    });

type SetupValues = z.infer<ReturnType<typeof setupSchema>>;

export function CompleteProfileForm({
  initialUser,
  next,
}: {
  initialUser: AuthUser | null;
  next?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const [availability, setAvailability] = useState<{
    username: string;
    state: "checking" | "available" | "unavailable" | "error";
  }>();
  const userQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: authApi.currentUser,
    enabled: !initialUser,
    initialData: initialUser ?? undefined,
    retry: false,
    staleTime: 60_000,
  });
  const user = initialUser ?? userQuery.data ?? null;
  const usernameRequired = Boolean(user?.accountSetup?.usernameRequired);
  const passwordRequired = Boolean(user?.accountSetup?.passwordRequired);
  const schema = useMemo(
    () => setupSchema(usernameRequired, passwordRequired),
    [passwordRequired, usernameRequired],
  );
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetupValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "", confirmPassword: "" },
  });
  const enteredUsername = useWatch({ control, name: "username" });
  const candidate = usernameSchema.safeParse(enteredUsername ?? "");
  const normalizedUsername = candidate.success ? candidate.data : undefined;
  const usernameState =
    availability && availability.username === normalizedUsername
      ? availability.state
      : undefined;
  const fallback = resolveDefaultWorkspace(
    user?.roles ?? [],
    user?.permissions ?? [],
  );
  const destination = safeLocalDestination(next, fallback);
  const safeDestination = destination.startsWith("/complete-profile")
    ? fallback
    : destination;

  useEffect(() => {
    if (saved) return;
    if (!user && !userQuery.isPending && !userQuery.isFetching) {
      router.replace(
        `/login?next=${encodeURIComponent(`/complete-profile?next=${encodeURIComponent(safeDestination)}`)}`,
      );
      return;
    }
    if (user && !user.accountSetup?.required) router.replace(safeDestination);
  }, [
    router,
    saved,
    safeDestination,
    user,
    userQuery.isFetching,
    userQuery.isPending,
  ]);

  useEffect(() => {
    if (!usernameRequired || !normalizedUsername) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setAvailability({ username: normalizedUsername, state: "checking" });
      void communityMemberApi
        .usernameAvailability(normalizedUsername, controller.signal)
        .then(({ available }) => {
          if (!controller.signal.aborted)
            setAvailability({
              username: normalizedUsername,
              state: available ? "available" : "unavailable",
            });
        })
        .catch(() => {
          if (!controller.signal.aborted)
            setAvailability({ username: normalizedUsername, state: "error" });
        });
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [normalizedUsername, usernameRequired]);

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(undefined);
    if (usernameRequired && usernameState === "unavailable") {
      setSubmitError("Username này đã được sử dụng. Hãy chọn tên khác.");
      return;
    }
    try {
      const updated = await authApi.completeAccountSetup({
        ...(usernameRequired
          ? { username: values.username?.trim().toLowerCase() }
          : {}),
        ...(passwordRequired ? { password: values.password } : {}),
      });
      setSaved(true);
      queryClient.setQueryData(["auth", "me"], updated);
      broadcastAuthSessionChange();
      router.replace(safeDestination);
      router.refresh();
    } catch (error) {
      setSubmitError(
        error instanceof ApiError && error.status === 409
          ? "Username này vừa được người khác chọn. Hãy thử tên khác."
          : "Chưa thể lưu thông tin lúc này. Vui lòng kiểm tra lại rồi thử lại.",
      );
    }
  });

  if (saved || !user || !user.accountSetup?.required) {
    return (
      <div className="grid min-h-[55vh] place-items-center" role="status">
        <span className="flex items-center gap-3 text-sm text-neutral-600">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          {saved
            ? "Đã lưu hồ sơ. Đang chuyển trang…"
            : "Đang kiểm tra tài khoản…"}
        </span>
      </div>
    );
  }

  return (
    <AuthCard
      description="Hoàn tất một vài thông tin để bắt đầu sử dụng tài khoản Tinh Hoa Việt."
      footer={
        <div className="flex flex-col items-center gap-3">
          <span>Đang đăng nhập bằng tài khoản của bạn?</span>
          <LogoutButton redirectTo="/login" />
        </div>
      }
      title="Hoàn thiện tài khoản"
    >
      <div className="flex items-start gap-3 rounded-xl border border-primary-100 bg-primary-50/70 p-4 text-sm leading-6 text-neutral-700">
        <ShieldCheck
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-primary-700"
        />
        <p>
          Mật khẩu tạo ở đây chỉ dùng để đăng nhập Tinh Hoa Việt, không thay đổi
          mật khẩu Gmail của bạn.
        </p>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-neutral-500">
          Email Google đã xác minh
        </p>
        <p className="mt-1 break-all font-medium text-neutral-950">
          {user.email}
        </p>
      </div>

      <form className="space-y-5" noValidate onSubmit={onSubmit}>
        {submitError ? (
          <p className="text-sm font-medium text-error" role="alert">
            {submitError}
          </p>
        ) : null}

        {usernameRequired ? (
          <>
            <FormField
              autoCapitalize="none"
              autoComplete="username"
              error={errors.username?.message}
              hint="3–24 ký tự: chữ không dấu, số và dấu gạch dưới."
              label="Username"
              {...register("username")}
            />
            {usernameState ? (
              <p aria-live="polite" className="-mt-3 text-sm text-neutral-600">
                {usernameState === "checking"
                  ? "Đang kiểm tra username…"
                  : usernameState === "available"
                    ? "Username có thể sử dụng."
                    : usernameState === "unavailable"
                      ? "Username này không khả dụng."
                      : "Chưa kiểm tra được. Username sẽ được xác nhận khi lưu."}
              </p>
            ) : null}
          </>
        ) : null}

        {passwordRequired ? (
          <>
            <FormField
              autoComplete="new-password"
              error={errors.password?.message}
              hint="Tối thiểu 12 ký tự. Hãy dùng mật khẩu riêng cho ứng dụng."
              label="Tạo mật khẩu"
              type="password"
              {...register("password")}
            />
            <FormField
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              label="Nhập lại mật khẩu"
              type="password"
              {...register("confirmPassword")}
            />
          </>
        ) : null}

        <Button
          className="auth-submit-button w-full"
          disabled={
            isSubmitting ||
            (usernameRequired && usernameState === "checking") ||
            (usernameRequired && usernameState === "unavailable")
          }
          type="submit"
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          ) : (
            <Check aria-hidden="true" className="size-5" />
          )}
          {isSubmitting ? "Đang lưu…" : "Hoàn tất và tiếp tục"}
        </Button>
      </form>
    </AuthCard>
  );
}
