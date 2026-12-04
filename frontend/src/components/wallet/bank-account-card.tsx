import type { ReactNode } from "react";

import type { WalletBankAccount } from "@/lib/api/types";
import { bankVerificationStatusLabel } from "@/lib/wallet-presentation";

import { BankLogo } from "./bank-logo";

export function BankAccountCard({
  account,
  selection,
  children,
}: {
  account: WalletBankAccount;
  selection?: {
    name: string;
    checked: boolean;
    disabled: boolean;
    onSelect: () => void;
  };
  children?: ReactNode;
}) {
  const details = (
    <>
      <BankLogo bankBin={account.bankBin} />
      <div className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
        <p className="text-sm font-semibold">{account.bankName}</p>
        <p className="text-sm text-[var(--theme-muted)]">
          {account.accountName}
        </p>
        <p className="text-sm font-medium tabular-nums">
          {account.accountNumberMasked}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1 text-xs font-medium">
          <span
            className={
              account.verificationStatus === "VERIFIED"
                ? "rounded-full bg-emerald-100 px-2 py-1 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                : "rounded-full bg-[var(--theme-elevated)] px-2 py-1 text-[var(--theme-muted)]"
            }
          >
            {bankVerificationStatusLabel(account.verificationStatus)}
          </span>
          {account.isDefault ? (
            <span className="rounded-full border border-[var(--theme-border)] px-2 py-1">
              Mặc định
            </span>
          ) : null}
          {!account.isActive ? (
            <span className="rounded-full border border-[var(--theme-border)] px-2 py-1">
              Đã vô hiệu hóa
            </span>
          ) : null}
        </div>
      </div>
    </>
  );
  return (
    <div
      className={`min-w-0 rounded-xl border ${selection?.checked ? "border-current bg-[var(--theme-elevated)]" : "border-[var(--theme-border)]"}`}
    >
      {selection ? (
        <label className="flex cursor-pointer items-start gap-3 p-3">
          {details}
          <input
            aria-label={`${account.bankName} ${account.accountNumberMasked} ${account.accountName}`}
            checked={selection.checked}
            className="mt-2 size-5 shrink-0"
            disabled={selection.disabled}
            name={selection.name}
            onChange={selection.onSelect}
            type="radio"
            value={account.id}
          />
        </label>
      ) : (
        <div className="flex items-start gap-3 p-3">{details}</div>
      )}
      {children ? (
        <div className="flex flex-wrap gap-2 border-t border-[var(--theme-border)] p-3">
          {children}
        </div>
      ) : null}
    </div>
  );
}
