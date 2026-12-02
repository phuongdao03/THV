"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  type User,
} from "firebase/auth";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ApiError, authApi } from "@/lib/api/client";
import { safeLocalDestination } from "@/lib/auth/safe-destination";
import { accountSetupPath } from "@/lib/auth/account-setup";
import { ensureReferralAttribution } from "@/lib/auth/referral-attribution";
import { broadcastAuthSessionChange } from "@/lib/auth/session-sync";
import {
  getFirebaseAuth,
  firebaseConfigured,
  prepareGooglePopup,
  usesSameOriginFirebaseAuth,
} from "@/lib/firebase/client";
import type { AccountType } from "@/lib/api/types";
import { AuthNavigationStatus } from "@/components/auth/auth-navigation-status";

const GOOGLE_REDIRECT_PENDING_KEY = "cns.google-oauth.redirect-pending";

function shouldUseMobileRedirect(): boolean {
  return (
    usesSameOriginFirebaseAuth() &&
    typeof navigator !== "undefined" &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  );
}

function hasPendingRedirect(): boolean {
  try {
    return sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === "1";
  } catch {
    return false;
  }
}

function setPendingRedirect(pending: boolean): void {
  try {
    if (pending) sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, "1");
    else sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
  } catch {
    // Redirect authentication can still complete when storage is unavailable.
  }
}

function oauthErrorMessage(error: unknown): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "Bạn đang ngoại tuyến. Hãy kiểm tra kết nối mạng rồi thử lại.";
  }
  if (
    error instanceof Error &&
    error.message === "FIREBASE_CLIENT_NOT_CONFIGURED"
  ) {
    return "Đăng nhập Google đang được cấu hình. Bạn có thể dùng email và mật khẩu trong lúc này.";
  }
  if (error instanceof ApiError) {
    if (error.code === "OAUTH_RATE_LIMITED")
      return "Bạn đã thử quá nhiều lần. Vui lòng chờ một lát rồi thử lại.";
    if (error.code === "OAUTH_IDENTITY_INVALID")
      return "Tài khoản Google chưa được xác minh. Vui lòng chọn tài khoản khác.";
    if (error.code === "OAUTH_PROVIDER_UNAVAILABLE")
      return "Đăng nhập Google đang tạm thời gián đoạn. Vui lòng thử lại sau.";
    if (error.code === "OAUTH_ACCOUNT_LINK_REQUIRED")
      return "Email này đã có tài khoản. Hãy đăng nhập bằng email và mật khẩu trước.";
    return "Không thể hoàn tất đăng nhập lúc này. Vui lòng thử lại.";
  }
  const code = (error as { code?: string } | null)?.code;
  if (code === "auth/popup-closed-by-user")
    return "Bạn đã đóng cửa sổ đăng nhập Google.";
  if (code === "auth/popup-blocked")
    return "Trình duyệt đã chặn cửa sổ đăng nhập Google. Hãy cho phép cửa sổ bật lên rồi thử lại.";
  if (code === "auth/unauthorized-domain")
    return "Tên miền hiện tại chưa được cho phép đăng nhập Google.";
  return "Không thể kết nối Google lúc này. Vui lòng thử lại.";
}

export function GoogleOAuthButton({
  accountType,
  next,
  label = "Tiếp tục với Google",
  disabled = false,
}: {
  accountType: AccountType;
  next?: string;
  label?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [popupReady, setPopupReady] = useState(() => !firebaseConfigured());
  const [error, setError] = useState<string>();

  const finishSignIn = useCallback(
    async (user: User) => {
      const idToken = await user.getIdToken(true);
      const destination = safeLocalDestination(next, "/workspace");
      const referral = await ensureReferralAttribution();
      const result = await authApi.exchangeFirebaseToken(
        idToken,
        accountType,
        destination,
        referral
          ? {
              referralCode: referral.referralCode,
              referralClickId: referral.clickId,
            }
          : undefined,
      );
      queryClient.setQueryData(["auth", "me"], result.user);
      broadcastAuthSessionChange();
      setNavigating(true);
      router.replace(
        result.user.accountSetup?.required
          ? accountSetupPath(destination)
          : destination,
      );
      router.refresh();
    },
    [accountType, next, queryClient, router],
  );

  useEffect(() => {
    if (!firebaseConfigured()) return;
    let active = true;
    if (shouldUseMobileRedirect()) {
      queueMicrotask(() => {
        if (active) setPopupReady(true);
      });
      return () => {
        active = false;
      };
    }
    void prepareGooglePopup()
      .catch(() => {
        // A failed warm-up must not permanently hide the sign-in action.
      })
      .finally(() => {
        if (active) setPopupReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!firebaseConfigured()) return;
    const redirectWasStarted = hasPendingRedirect();
    if (!redirectWasStarted && !shouldUseMobileRedirect()) return;
    let active = true;

    if (redirectWasStarted) {
      queueMicrotask(() => {
        if (active) setIsPending(true);
      });
    }

    void getRedirectResult(getFirebaseAuth())
      .then(async (credential) => {
        if (credential) {
          setPendingRedirect(false);
          await finishSignIn(credential.user);
          return;
        }
        if (!active) return;
        setPendingRedirect(false);
        setIsPending(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setNavigating(false);
        setPendingRedirect(false);
        setIsPending(false);
        if (redirectWasStarted) setError(oauthErrorMessage(cause));
      });

    return () => {
      active = false;
    };
  }, [finishSignIn]);

  async function startGoogleOAuth() {
    setError(undefined);
    setIsPending(true);
    setPendingRedirect(false);
    try {
      if (!firebaseConfigured())
        throw new Error("FIREBASE_CLIENT_NOT_CONFIGURED");
      const auth = getFirebaseAuth();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      if (shouldUseMobileRedirect()) {
        setPendingRedirect(true);
        await signInWithRedirect(auth, provider);
        return;
      }
      const credential = await signInWithPopup(auth, provider);
      await finishSignIn(credential.user);
    } catch (cause) {
      setNavigating(false);
      setPendingRedirect(false);
      setError(oauthErrorMessage(cause));
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-3">
      {navigating ? <AuthNavigationStatus /> : null}
      {error ? (
        <p
          className="rounded-md border border-[#ff8d82]/35 bg-[#3a1b19] px-3.5 py-3 text-sm font-medium text-[#ffb4aa]"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <button
        className="auth-google-button auth-submit-button flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-[#ad8883]/45 bg-[#171717] px-4 text-sm font-bold text-[#e5e2e1] transition-colors hover:border-[#ffb4aa] hover:bg-[#242222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb4aa] disabled:pointer-events-none disabled:opacity-60"
        disabled={disabled || isPending || !popupReady}
        onClick={startGoogleOAuth}
        type="button"
      >
        {isPending ? (
          <LoaderCircle
            aria-hidden="true"
            className="auth-activity-spinner size-5"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-sm bg-[#e5e2e1] text-xs font-black text-[#242222]"
          >
            G
          </span>
        )}
        {!popupReady
          ? "Đang chuẩn bị Google…"
          : isPending
            ? "Đang kết nối Google…"
            : label}
      </button>
    </div>
  );
}
