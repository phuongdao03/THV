"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AuthCard, AuthLink } from "@/components/auth/auth-card";
import { FormField } from "@/components/auth/form-field";
import { GoogleOAuthButton } from "@/components/auth/google-oauth-button";
import { Button } from "@/components/ui/button";
import { deliverVerificationEmail } from "@/lib/auth/verification-email";
import { safeLocalDestination } from "@/lib/auth/safe-destination";
import { registerSchema, type RegisterValues } from "@/lib/auth/schemas";
import { firebaseConfigured, getFirebaseAuth } from "@/lib/firebase/client";
import { ensureReferralAttribution } from "@/lib/auth/referral-attribution";
import { communityMemberApi } from "@/lib/api/client";
import { saveSignupIdentity, usernameSchema } from "@/lib/auth/username";

export function RegisterForm({
  next,
  referralCode,
}: {
  next?: string;
  referralCode?: string;
}) {
  const safeNext = next ? safeLocalDestination(next, "/workspace") : undefined;
  const loginHref = safeNext
    ? `/login?next=${encodeURIComponent(safeNext)}`
    : "/login";
  const [submitError, setSubmitError] = useState<string>();
  const [acceptedEmail, setAcceptedEmail] = useState<string>();
  const [emailStatus, setEmailStatus] = useState<
    "sending" | "sent" | "pending"
  >("sending");
  const [attempt, setAttempt] = useState(0);
  const [submitPhase, setSubmitPhase] = useState<"creating" | "sending">();
  useEffect(() => {
    void ensureReferralAttribution(referralCode);
  }, [referralCode]);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });
  const enteredUsername = useWatch({ control, name: "username" });
  const candidate = usernameSchema.safeParse(enteredUsername);
  const normalizedUsername = candidate.success ? candidate.data : undefined;
  const [availability, setAvailability] = useState<{
    username: string;
    state: "checking" | "available" | "unavailable" | "error";
  }>();
  const usernameState =
    availability?.username === normalizedUsername
      ? availability?.state
      : undefined;
  useEffect(() => {
    if (!normalizedUsername || acceptedEmail) return;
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
            setAvailability({
              username: normalizedUsername,
              state: "error",
            });
        });
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [normalizedUsername, acceptedEmail]);

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(undefined);
    if (usernameState === "unavailable") {
      setSubmitError("Username này không khả dụng. Vui lòng chọn tên khác.");
      return;
    }
    setAttempt((value) => value + 1);
    setSubmitPhase("creating");
    let accountCreated = false;
    try {
      // Give the browser a frame to show progress before Firebase initializes.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      if (!firebaseConfigured())
        throw new Error("FIREBASE_CLIENT_NOT_CONFIGURED");
      const auth = getFirebaseAuth();
      auth.languageCode = "vi";
      const credential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password,
      );
      accountCreated = true;
      saveSignupIdentity(credential.user.uid, {
        username: values.username,
        displayName: values.displayName,
      });
      setAcceptedEmail(values.email.trim());
      setEmailStatus("sending");
      setSubmitPhase("sending");
      try {
        await deliverVerificationEmail(credential.user, next);
        setEmailStatus("sent");
      } finally {
        await signOut(auth).catch(() => undefined);
      }
    } catch (error) {
      if (accountCreated) setEmailStatus("pending");
      const code = (error as { code?: string } | null)?.code;
      setSubmitError(
        accountCreated
          ? "Tài khoản đã được tạo nhưng chưa gửi được email xác minh. Hãy đăng nhập bằng email và mật khẩu vừa tạo để gửi lại liên kết."
          : typeof navigator !== "undefined" && !navigator.onLine
            ? "Bạn đang ngoại tuyến. Hãy kiểm tra kết nối mạng rồi thử lại."
            : code === "auth/email-already-in-use"
              ? "Email này đã được sử dụng. Hãy đăng nhập hoặc đặt lại mật khẩu nếu bạn đã có tài khoản."
              : code === "auth/operation-not-allowed"
                ? "Đăng ký bằng email đang tạm thời gián đoạn. Bạn có thể tiếp tục với Google hoặc thử lại sau."
                : code === "auth/weak-password"
                  ? "Mật khẩu chưa đáp ứng yêu cầu bảo mật. Vui lòng chọn mật khẩu mạnh hơn."
                  : "Chưa thể tạo tài khoản. Kiểm tra kết nối rồi thử lại; nếu bạn đã nhận email xác minh, hãy chuyển sang đăng nhập.",
      );
    } finally {
      setSubmitPhase(undefined);
    }
  });

  return (
    <AuthCard
      description="Tạo tài khoản để gửi hồ sơ, lưu bản nháp và theo dõi tiến độ."
      footer={
        <>
          Đã có tài khoản? <AuthLink href={loginHref}>Đăng nhập</AuthLink>
        </>
      }
      title="Tạo tài khoản"
    >
      {acceptedEmail ? (
        <div
          className="auth-registration-result rounded-lg border p-4 text-sm"
          role="status"
        >
          <p className="font-semibold">Tài khoản đã được tạo</p>
          {emailStatus === "sending" ? (
            <p className="mt-2 flex items-center gap-2">
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
              Đang gửi liên kết xác minh tới {acceptedEmail}…
            </p>
          ) : null}
          {emailStatus === "sent" ? (
            <>
              <p className="mt-3 font-semibold">
                Kiểm tra email để hoàn tất đăng ký
              </p>
              <p className="mt-2">
                Chúng tôi đã gửi liên kết xác minh tới{" "}
                <strong>{acceptedEmail}</strong>. Hãy mở Hộp thư đến hoặc thư
                rác, chọn “Xác minh email”, rồi quay lại đăng nhập.
              </p>
            </>
          ) : null}
          {emailStatus === "pending" && (
            <p className="mt-3" role="alert">
              {submitError}
            </p>
          )}
          <p className="mt-2">
            Đăng nhập sau khi xác minh email để lưu tên hiển thị và Username.
          </p>
          <p className="mt-3">
            <AuthLink href={loginHref}>Đăng nhập để tiếp tục</AuthLink>
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <form className="space-y-5" noValidate onSubmit={onSubmit}>
            {submitError ? (
              <p className="text-sm font-medium text-error" role="alert">
                {submitError}
              </p>
            ) : null}
            <FormField
              autoComplete="name"
              error={errors.displayName?.message}
              label="Tên hiển thị"
              {...register("displayName")}
            />
            <FormField
              autoComplete="username"
              autoCapitalize="none"
              error={errors.username?.message}
              hint="3–24 ký tự gồm chữ không dấu, số và dấu gạch dưới đơn."
              label="Username"
              {...register("username")}
            />
            {usernameState ? (
              <p
                aria-live="polite"
                className="text-sm text-[var(--theme-muted)]"
              >
                {usernameState === "checking"
                  ? "Đang kiểm tra Username…"
                  : usernameState === "available"
                    ? "Username có thể sử dụng."
                    : usernameState === "unavailable"
                      ? "Username này không khả dụng."
                      : "Chưa kiểm tra được Username. Tên sẽ được kiểm tra khi lưu."}
              </p>
            ) : null}
            <FormField
              autoComplete="email"
              error={errors.email?.message}
              label="Email"
              type="email"
              {...register("email")}
            />
            <FormField
              autoComplete="new-password"
              error={errors.password?.message}
              hint="Dùng ít nhất 12 ký tự."
              label="Mật khẩu"
              type="password"
              {...register("password")}
            />
            <FormField
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              label="Xác nhận mật khẩu"
              type="password"
              {...register("confirmPassword")}
            />
            <Button
              className="auth-submit-button w-full"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="auth-activity-spinner size-5"
                />
              ) : null}
              {submitPhase === "sending"
                ? "Đang gửi email xác minh…"
                : isSubmitting
                  ? "Đang tạo tài khoản…"
                  : "Đăng ký"}
            </Button>
            {isSubmitting ? (
              <div className="auth-submit-progress" role="status">
                <span>
                  {submitPhase === "sending"
                    ? "Tài khoản đã tạo. Đang gửi thư xác minh…"
                    : "Đang tạo tài khoản của bạn…"}
                </span>
                <span
                  aria-hidden="true"
                  className="auth-submit-progress__track"
                >
                  <span className="auth-submit-progress__bar" />
                </span>
              </div>
            ) : null}
          </form>
          <div aria-hidden="true" className="flex items-center gap-3">
            <span className="h-px flex-1 bg-white/10" />
            <span className="font-mono text-[0.6rem] tracking-[0.12em] text-[#6f6d6c] uppercase">
              Hoặc tiếp tục với Google
            </span>
            <span className="h-px flex-1 bg-white/10" />
          </div>
          <GoogleOAuthButton
            key={attempt}
            accountType="PUBLIC_USER"
            next={safeNext}
            disabled={isSubmitting}
          />
        </div>
      )}
    </AuthCard>
  );
}
