"use client";

import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { notificationKeys } from "@/lib/notification-query-keys";
import { IntentLink } from "@/components/ui/intent-link";
import { notificationApi, walletApi } from "@/lib/api/client";
import { formatVnd, walletKey } from "@/lib/wallet/summary";

const subscribeToHydration = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function ApplicantAccountSummary({ userId }: { userId: string }) {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    clientSnapshot,
    serverSnapshot,
  );

  const wallet = useQuery({
    queryKey: walletKey(userId),
    queryFn: () => walletApi.summary(),
    staleTime: 30_000,
  });
  const unread = useQuery({
    queryKey: notificationKeys.unread(userId),
    queryFn: () => notificationApi.unreadCount(),
    staleTime: 30_000,
    refetchInterval: 45_000,
  });
  return (
    <section
      aria-label="Ví và thông báo"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <div className="min-w-0 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
        <h2 className="text-sm font-bold text-[var(--theme-muted)]">
          Số dư khả dụng
        </h2>
        {!hydrated ? (
          <p role="status" className="mt-2 text-sm">
            Đang tải số dư…
          </p>
        ) : wallet.isError ? (
          <div role="alert" className="mt-2 text-sm">
            <p>Chưa tải được số dư.</p>
            <button
              type="button"
              className="min-h-11 font-bold underline"
              onClick={() => void wallet.refetch()}
            >
              Tải lại số dư
            </button>
          </div>
        ) : wallet.data ? (
          <p className="mt-2 break-words text-2xl font-bold tabular-nums">
            {formatVnd(wallet.data.balanceMinor)}
          </p>
        ) : (
          <p role="status" className="mt-2 text-sm">
            Đang tải số dư…
          </p>
        )}
        <IntentLink
          href="/wallet"
          className="mt-2 inline-flex min-h-11 items-center text-sm font-bold underline"
        >
          Mở ví và nạp tiền
        </IntentLink>
      </div>
      <div className="min-w-0 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
        <h2 className="text-sm font-bold text-[var(--theme-muted)]">
          Thông báo của bạn
        </h2>
        {!hydrated ? (
          <p role="status" className="mt-2 text-sm">
            Đang tải thông báo…
          </p>
        ) : unread.isError ? (
          <div role="alert" className="mt-2 text-sm">
            <p>Chưa tải được thông báo.</p>
            <button
              type="button"
              className="min-h-11 font-bold underline"
              onClick={() => void unread.refetch()}
            >
              Tải lại số thông báo
            </button>
          </div>
        ) : unread.data ? (
          <p className="mt-2 text-lg font-bold">
            {unread.data.unreadCount > 0
              ? `${unread.data.unreadCount} thông báo chưa đọc`
              : "Không có thông báo chưa đọc"}
          </p>
        ) : (
          <p role="status" className="mt-2 text-sm">
            Đang tải thông báo…
          </p>
        )}
        <IntentLink
          href="/notifications"
          className="mt-2 inline-flex min-h-11 items-center text-sm font-bold underline"
        >
          Xem thông báo
        </IntentLink>
      </div>
    </section>
  );
}
