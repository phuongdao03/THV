import type { WalletWithdrawalSettings } from "@/lib/api/types";

// Mirrors the server's integer fee rounding for display. Saved results use the API amounts.
export function withdrawalPreview(
  amount: number,
  settings: Pick<WalletWithdrawalSettings, "feeMode" | "feeValue">,
) {
  const { feeMode, feeValue } = settings;
  if (!Number.isSafeInteger(amount) || amount <= 0) return;
  if (!Number.isSafeInteger(feeValue) || feeValue < 0) return;

  const fee =
    feeMode === "NONE"
      ? 0
      : feeMode === "FIXED"
        ? feeValue
        : Number((BigInt(amount) * BigInt(feeValue)) / BigInt(10_000));
  return { fee, net: amount - fee };
}

export function withdrawalAmountSuggestions(
  minimum: number,
  maximum: number,
  available: number,
  dailyLimit: number,
) {
  const ceiling = Math.min(maximum, available, dailyLimit);
  return [...new Set([minimum, 100_000, 200_000, 500_000, 1_000_000, ceiling])]
    .filter((amount) => amount > 0 && amount >= minimum && amount <= ceiling)
    .sort((first, second) => first - second);
}
