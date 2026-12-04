"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { affiliateApi, withdrawalApi } from "@/lib/api/client";
import type { WalletWithdrawal } from "@/lib/api/types";
import { useAuthUser } from "@/lib/auth/user-context";
import { withdrawalStatusLabel } from "@/lib/wallet-presentation";
import { bankBinForName } from "@/lib/wallet/bank-search";
import {
  caretAfterDigitCount,
  formatAmountDigits,
  formatVnd,
} from "@/lib/wallet/summary";
import {
  withdrawalAmountSuggestions,
  withdrawalPreview,
} from "@/lib/wallet/withdrawal-preview";

import { BankAccountCard } from "./bank-account-card";
import { BankAccountsPanel } from "./bank-accounts-panel";
import { BankLogo } from "./bank-logo";

function requestKey() {
  return globalThis.crypto?.randomUUID?.() ?? `withdrawal-${Date.now()}`;
}

function WithdrawalRow({
  item,
  bankBin,
  onCancel,
  isCancelling,
}: {
  item: WalletWithdrawal;
  bankBin?: string;
  onCancel: (id: string) => void;
  isCancelling: boolean;
}) {
  return (
    <li className="py-4 first:pt-1 last:pb-1">
      <article className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <BankLogo bankBin={bankBin} size="sm" />
          <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
            <p className="font-semibold tabular-nums">
              {formatVnd(item.amountMinor)}
            </p>
            <p className="text-sm text-[var(--theme-muted)]">
              {item.bankNameSnapshot} · {item.accountNumberMasked}
            </p>
            <p className="text-xs text-[var(--theme-muted)]">
              <time dateTime={item.createdAt}>
                {new Date(item.createdAt).toLocaleString("vi-VN")}
              </time>
            </p>
            {item.rejectionReason ? (
              <p className="text-sm text-red-700">
                Lý do: {item.rejectionReason}
              </p>
            ) : null}
            <p className="text-xs text-[var(--theme-muted)]">
              Phí {formatVnd(item.feeMinor)} ·{" "}
              {item.status === "SUCCEEDED" ? "Đã nhận" : "Số tiền sau phí"}{" "}
              {formatVnd(item.netAmountMinor)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-9 items-center rounded-full border border-[var(--theme-border)] bg-[var(--theme-elevated)] px-3 text-xs font-bold">
            {withdrawalStatusLabel(item.status)}
          </span>
          {item.status === "PENDING_REVIEW" ? (
            <Button
              className="min-h-10"
              disabled={isCancelling}
              onClick={() => onCancel(item.id)}
              type="button"
              variant="outline"
            >
              Hủy yêu cầu
            </Button>
          ) : null}
        </div>
      </article>
    </li>
  );
}

export function WalletWithdrawalWorkspace({
  balanceCard,
}: {
  balanceCard?: ReactNode;
}) {
  const user = useAuthUser();
  const client = useQueryClient();
  const privileged = user?.roles.some((role) =>
    ["SUPER_ADMIN", "MODERATOR"].includes(role),
  );
  const userId = user?.id;
  const affiliate = useQuery({
    queryKey: ["affiliate", "me", userId],
    queryFn: affiliateApi.me,
    enabled: Boolean(userId) && !privileged,
    staleTime: 0,
  });
  const banks = useQuery({
    queryKey: ["wallet", "banks"],
    queryFn: withdrawalApi.banks,
    enabled: Boolean(userId) && !privileged,
  });
  const accounts = useQuery({
    queryKey: ["wallet", "bank-accounts", userId],
    queryFn: withdrawalApi.bankAccounts,
    enabled: Boolean(userId) && !privileged,
  });
  const settings = useQuery({
    queryKey: ["wallet", "withdrawal-settings"],
    queryFn: withdrawalApi.settings,
    enabled: Boolean(userId) && !privileged,
  });
  const withdrawals = useQuery({
    queryKey: ["wallet", "withdrawals", userId],
    queryFn: withdrawalApi.list,
    enabled: Boolean(userId) && !privileged,
  });
  const [amount, setAmount] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");
  const [requestError, setRequestError] = useState(false);
  const [reviewAccountId, setReviewAccountId] = useState("");
  const amountId = useId();
  const selectionName = useId();
  const lastRequest = useRef<{
    accountId: string;
    amount: number;
    key: string;
  } | null>(null);
  const sending = useRef(false);
  const enabledAccounts = (accounts.data ?? []).filter((item) => item.isActive);
  const selectedAccount =
    enabledAccounts.find((item) => item.id === bankAccountId) ??
    enabledAccounts.find((item) => item.isDefault);
  const selectedAccountId = selectedAccount?.id ?? "";
  const available = affiliate.data?.availableBalanceMinor ?? 0;
  const min = settings.data?.minimumAmountMinor ?? 0;
  const max = settings.data?.maximumAmountMinor ?? 0;
  const amountMinor = /^\d+$/.test(amount) ? Number(amount) : 0;
  const validAmount =
    Number.isSafeInteger(amountMinor) &&
    amountMinor >= min &&
    amountMinor <= max &&
    amountMinor <= available;
  const preview =
    validAmount && settings.data
      ? withdrawalPreview(amountMinor, settings.data)
      : undefined;
  const suggestions = settings.data
    ? withdrawalAmountSuggestions(
        min,
        max,
        available,
        settings.data.dailyLimitMinor,
      )
    : [];
  const amountError = Boolean(amount && !validAmount);
  const canContinue = Boolean(
    selectedAccountId &&
      validAmount &&
      available > 0 &&
      settings.data?.enabled &&
      affiliate.isSuccess &&
      accounts.isSuccess,
  );

  function updateAmount(value: string) {
    setAmount(value);
    if (value !== amount) lastRequest.current = null;
    setRequestError(false);
  }
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["wallet", "withdrawals", userId] }),
      client.invalidateQueries({ queryKey: ["affiliate", "me", userId] }),
    ]);
  };
  const create = useMutation({
    mutationFn: ({
      accountId,
      amount,
      requestId,
    }: {
      accountId: string;
      amount: number;
      requestId: string;
    }) => withdrawalApi.create(accountId, amount, requestId),
    onSuccess: async () => {
      setAmount("");
      setRequestError(false);
      setReviewAccountId("");
      lastRequest.current = null;
      await refresh();
    },
    onError: () => {
      setRequestError(true);
      setReviewAccountId("");
    },
    onSettled: () => {
      sending.current = false;
    },
  });
  const cancel = useMutation({
    mutationFn: withdrawalApi.cancel,
    onSuccess: refresh,
  });

  if (privileged) return null;

  const loading = affiliate.isPending || settings.isPending;
  const unavailable = settings.data && !settings.data.enabled;
  return (
    <div className="space-y-5">
      <div className={balanceCard ? "grid gap-4 xl:grid-cols-2" : undefined}>
        {balanceCard}
        <section
          aria-labelledby="commission-withdrawable-title"
          className="min-w-0 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 sm:p-6"
        >
          <h2
            id="commission-withdrawable-title"
            className="flex items-center gap-2 text-sm font-semibold text-[var(--theme-muted)]"
          >
            <ArrowUpRight aria-hidden="true" className="size-4" />
            Hoa hồng có thể rút
          </h2>
          {affiliate.isPending ? (
            <p aria-busy="true" className="mt-3 text-sm" role="status">
              Đang tải số dư hoa hồng…
            </p>
          ) : affiliate.isError ? (
            <p role="alert" className="mt-3 text-sm text-red-700">
              Chưa tải được số dư hoa hồng.
            </p>
          ) : (
            <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight [overflow-wrap:anywhere] sm:text-4xl">
              {formatVnd(available)}
            </p>
          )}
          <p className="mt-4 text-sm text-[var(--theme-muted)]">
            Hoa hồng khả dụng để chuyển về tài khoản ngân hàng.
          </p>
          <nav
            aria-label="Thao tác hoa hồng"
            className="mt-5 flex flex-wrap gap-2"
          >
            <a
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--theme-border)] px-3 text-sm font-semibold hover:bg-[var(--theme-elevated)]"
              href="#withdrawal-request-title"
            >
              Rút hoa hồng
            </a>
            <a
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--theme-border)] px-3 text-sm font-semibold hover:bg-[var(--theme-elevated)]"
              href="#withdrawal-history-title"
            >
              Lịch sử yêu cầu
            </a>
          </nav>
        </section>
      </div>

      <section
        aria-labelledby="withdrawal-request-title"
        className="space-y-4 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 sm:p-6"
      >
        <div>
          <h2
            id="withdrawal-request-title"
            className="scroll-mt-24 text-xl font-bold"
            tabIndex={-1}
          >
            Yêu cầu rút hoa hồng
          </h2>
          <p className="mt-1 text-sm text-[var(--theme-muted)]">
            Yêu cầu sẽ chờ quản trị viên kiểm tra. Gửi yêu cầu không tự động
            chuyển tiền.
          </p>
        </div>
        {loading ? (
          <p aria-busy="true" className="text-sm" role="status">
            Đang tải điều kiện rút…
          </p>
        ) : settings.isError || affiliate.isError ? (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 p-4"
            role="alert"
          >
            <p className="text-sm text-red-700">
              Chưa tải được điều kiện rút. Vui lòng thử lại.
            </p>
            <Button
              className="min-h-10"
              onClick={() =>
                void Promise.all([settings.refetch(), affiliate.refetch()])
              }
              type="button"
              variant="outline"
            >
              Tải lại
            </Button>
          </div>
        ) : unavailable ? (
          <p
            className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
            role="status"
          >
            Chức năng rút tiền hiện chưa được mở. Bạn vẫn có thể xem lịch sử yêu
            cầu rút.
          </p>
        ) : (
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (canContinue && !create.isPending)
                setReviewAccountId(selectedAccountId);
            }}
          >
            <div className="space-y-2">
              <label className="text-sm font-semibold" htmlFor={amountId}>
                Số tiền muốn rút (đồng)
              </label>
              <div className="relative">
                <input
                  aria-describedby={`${amountId}-limit${amountError ? ` ${amountId}-error` : ""}`}
                  aria-invalid={amountError}
                  autoComplete="off"
                  className="min-h-14 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-elevated)] py-2 pr-16 pl-4 text-xl font-semibold tabular-nums aria-invalid:border-red-500"
                  disabled={create.isPending}
                  id={amountId}
                  inputMode="numeric"
                  onChange={(event) => {
                    const input = event.currentTarget;
                    if (!/^[\d.]*$/.test(input.value)) return;
                    const digitsBeforeCaret = input.value
                      .slice(0, input.selectionStart ?? input.value.length)
                      .replace(/\D/g, "").length;
                    const next = input.value
                      .replace(/\./g, "")
                      .replace(/^0+(?=\d)/, "");
                    updateAmount(next);
                    window.requestAnimationFrame(() => {
                      if (document.activeElement !== input) return;
                      const caret = caretAfterDigitCount(
                        formatAmountDigits(next),
                        digitsBeforeCaret,
                      );
                      input.setSelectionRange(caret, caret);
                    });
                  }}
                  placeholder="0"
                  required
                  value={formatAmountDigits(amount)}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-[var(--theme-muted)]"
                >
                  VND
                </span>
              </div>
              <p
                className="text-xs text-[var(--theme-muted)]"
                id={`${amountId}-limit`}
              >
                Mỗi yêu cầu từ {formatVnd(min)} đến {formatVnd(max)}.
              </p>
              {amountError ? (
                <p
                  className="text-sm text-red-700 dark:text-red-300"
                  id={`${amountId}-error`}
                  role="alert"
                >
                  {amountMinor > available
                    ? "Số tiền vượt quá hoa hồng khả dụng."
                    : "Nhập số tiền trong giới hạn cho mỗi yêu cầu."}
                </p>
              ) : null}
              {suggestions.length ? (
                <div
                  aria-label="Mức rút gợi ý"
                  className="flex flex-wrap gap-2"
                  role="group"
                >
                  {suggestions.map((suggestion) => (
                    <Button
                      aria-pressed={suggestion === amountMinor}
                      className="min-h-11 rounded-full aria-pressed:border-current aria-pressed:bg-[var(--theme-elevated)]"
                      disabled={create.isPending}
                      key={suggestion}
                      onClick={() => updateAmount(String(suggestion))}
                      type="button"
                      variant="outline"
                    >
                      {formatVnd(suggestion)}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>
            <fieldset className="min-w-0 space-y-3">
              <legend className="text-sm font-semibold">
                Tài khoản nhận tiền
              </legend>
              {accounts.isPending ? (
                <p
                  role="status"
                  className="mt-2 text-sm text-[var(--theme-muted)]"
                >
                  Đang tải tài khoản nhận tiền…
                </p>
              ) : accounts.isError ? (
                <p className="mt-2 text-sm text-red-700 dark:text-red-300">
                  Chưa tải được tài khoản nhận tiền.
                </p>
              ) : !enabledAccounts.length ? (
                <p className="mt-2 text-sm text-[var(--theme-muted)]">
                  Bạn chưa có tài khoản nhận tiền đang hoạt động.
                </p>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {enabledAccounts.map((account) => (
                    <BankAccountCard
                      account={account}
                      key={account.id}
                      selection={{
                        name: selectionName,
                        checked: selectedAccountId === account.id,
                        disabled: create.isPending,
                        onSelect: () => {
                          setBankAccountId(account.id);
                          lastRequest.current = null;
                          setRequestError(false);
                        },
                      }}
                    />
                  ))}
                </div>
              )}
              <a
                className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
                href="#add-bank-account"
              >
                Thêm tài khoản ngân hàng
              </a>
            </fieldset>
            {preview ? (
              <WithdrawalEstimate fee={preview.fee} net={preview.net} />
            ) : null}
            <Button
              className="min-h-12 justify-self-stretch sm:justify-self-start"
              disabled={!canContinue || create.isPending}
              type="submit"
            >
              Kiểm tra yêu cầu
            </Button>
            <p className="text-xs text-[var(--theme-muted)]">
              Bạn cần xác minh danh tính và dùng tài khoản ngân hàng đủ điều
              kiện.
            </p>
            {requestError ? (
              <p
                role="alert"
                className="text-sm text-red-700 dark:text-red-300"
              >
                Chưa gửi được yêu cầu. Kiểm tra trạng thái trong lịch sử trước
                khi gửi lại.
              </p>
            ) : null}
          </form>
        )}
        <ConfirmationDialog
          confirmDisabled={
            !canContinue || reviewAccountId !== selectedAccountId
          }
          confirmLabel="Gửi yêu cầu rút"
          description="Kiểm tra số tiền và tài khoản nhận trước khi gửi yêu cầu."
          isPending={create.isPending}
          onCancel={() => {
            if (!sending.current) setReviewAccountId("");
          }}
          onConfirm={() => {
            if (
              !canContinue ||
              reviewAccountId !== selectedAccountId ||
              sending.current
            )
              return;
            sending.current = true;
            const previous = lastRequest.current;
            const requestId =
              previous?.accountId === reviewAccountId &&
              previous.amount === amountMinor
                ? previous.key
                : requestKey();
            lastRequest.current = {
              accountId: reviewAccountId,
              amount: amountMinor,
              key: requestId,
            };
            create.mutate({
              accountId: reviewAccountId,
              amount: amountMinor,
              requestId,
            });
          }}
          open={Boolean(reviewAccountId)}
          title="Kiểm tra yêu cầu rút"
        >
          {selectedAccount?.id === reviewAccountId ? (
            <div
              className="mt-4 space-y-3"
              data-dialog-initial-focus
              tabIndex={-1}
            >
              <BankAccountCard account={selectedAccount} />
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span>Số tiền yêu cầu</span>
                <strong className="tabular-nums">
                  {formatVnd(amountMinor)}
                </strong>
              </div>
              {preview ? (
                <WithdrawalEstimate fee={preview.fee} net={preview.net} />
              ) : null}
            </div>
          ) : (
            <p className="mt-4 text-sm">
              Tài khoản nhận tiền đã thay đổi. Hãy quay lại để kiểm tra.
            </p>
          )}
        </ConfirmationDialog>
      </section>

      <BankAccountsPanel
        accounts={accounts.data ?? []}
        banks={banks.data ?? []}
        isError={accounts.isError || banks.isError}
        isLoading={accounts.isPending || banks.isPending}
        onRetry={() => void Promise.all([accounts.refetch(), banks.refetch()])}
      />

      <section
        aria-labelledby="withdrawal-history-title"
        className="space-y-3 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 sm:p-5"
      >
        <h2
          id="withdrawal-history-title"
          className="scroll-mt-24 text-lg font-bold sm:text-xl"
          tabIndex={-1}
        >
          Lịch sử yêu cầu rút
        </h2>
        {create.data ? (
          <p
            role="status"
            className="mt-3 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-950"
          >
            Mã yêu cầu {create.data.providerReference}:{" "}
            {withdrawalStatusLabel(create.data.status)}. Gửi yêu cầu không tự
            động chuyển tiền.
          </p>
        ) : null}
        {withdrawals.isPending ? (
          <p aria-busy="true" className="py-5 text-sm" role="status">
            Đang tải lịch sử…
          </p>
        ) : withdrawals.isError ? (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 p-4"
            role="alert"
          >
            <p className="text-sm text-red-700">
              Chưa tải được lịch sử yêu cầu rút.
            </p>
            <Button
              className="min-h-10"
              onClick={() => void withdrawals.refetch()}
              type="button"
              variant="outline"
            >
              Tải lại
            </Button>
          </div>
        ) : withdrawals.data?.length ? (
          <ul className="mt-2 divide-y divide-[var(--theme-border)]">
            {withdrawals.data.map((item) => (
              <WithdrawalRow
                bankBin={bankBinForName(
                  banks.data ?? [],
                  item.bankNameSnapshot,
                )}
                isCancelling={cancel.isPending}
                item={item}
                key={item.id}
                onCancel={(id) => cancel.mutate(id)}
              />
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-[var(--theme-border)] p-5 text-sm text-[var(--theme-muted)]">
            Chưa có yêu cầu rút nào.
          </p>
        )}
        {cancel.isError ? (
          <p role="alert" className="text-sm text-red-700">
            Không hủy được yêu cầu. Vui lòng tải lại trạng thái rồi thử lại.
          </p>
        ) : null}
      </section>
    </div>
  );
}

function WithdrawalEstimate({ fee, net }: { fee: number; net: number }) {
  if (net <= 0)
    return (
      <p className="text-sm text-[var(--theme-muted)]">
        Số tiền rút cần lớn hơn phí dự kiến {formatVnd(fee)}.
      </p>
    );
  return (
    <dl className="space-y-2 rounded-xl bg-[var(--theme-elevated)] p-4 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <dt>Phí dự kiến</dt>
        <dd className="tabular-nums">{formatVnd(fee)}</dd>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t border-[var(--theme-border)] pt-2 font-semibold">
        <dt>Dự kiến thực nhận</dt>
        <dd className="tabular-nums">{formatVnd(net)}</dd>
      </div>
    </dl>
  );
}
