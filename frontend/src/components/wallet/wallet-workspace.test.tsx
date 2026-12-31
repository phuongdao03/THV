import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { WalletWorkspace } from "./wallet-workspace";

const { api, affiliateApi, withdrawalApi, auth } = vi.hoisted(() => ({
  api: {
    summary: vi.fn(),
    topup: vi.fn(),
    reconcile: vi.fn(),
    resume: vi.fn(),
  },
  affiliateApi: { me: vi.fn() },
  withdrawalApi: {
    banks: vi.fn(),
    bankAccounts: vi.fn(),
    addBankAccount: vi.fn(),
    setDefaultBankAccount: vi.fn(),
    disableBankAccount: vi.fn(),
    settings: vi.fn(),
    list: vi.fn(),
    create: vi.fn(),
    cancel: vi.fn(),
  },
  auth: { user: null as { id: string; roles: string[] } | null },
}));

vi.mock("@/lib/api/client", () => ({
  walletApi: api,
  affiliateApi,
  withdrawalApi,
}));
vi.mock("@/lib/auth/user-context", () => ({ useAuthUser: () => auth.user }));

const summary = {
  balanceMinor: 0,
  currency: "VND" as const,
  provider: "payos",
  transactions: [],
  topups: [],
};

function renderWorkspace() {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <WalletWorkspace />
    </QueryClientProvider>,
  );
}

describe("WalletWorkspace", () => {
  it("keeps the wallet title and recovery action when loading fails", async () => {
    api.summary.mockRejectedValue(new Error("Unavailable"));
    renderWorkspace();
    expect(await screen.findByRole("alert")).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 1, name: "Ví của tôi" }),
    ).toBeDefined();
    expect(screen.getByRole("button", { name: "Tải lại ví" })).toBeDefined();
    expect(screen.queryByRole("region", { name: "Số dư ví" })).toBeNull();
  });
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { id: "member-1", roles: ["USER"] };
    api.summary.mockResolvedValue(summary);
    affiliateApi.me.mockResolvedValue({
      referralCode: "THV-ABC123",
      referralUrl: "https://example.test/r/THV-ABC123",
      status: "ACTIVE",
      clickCount: 0,
      attributedUserCount: 0,
      pendingCommissionMinor: 0,
      onHoldCommissionMinor: 0,
      availableBalanceMinor: 0,
      reservedBalanceMinor: 0,
      lifetimeEarnedMinor: 0,
      totalWithdrawnMinor: 0,
      totalReversedMinor: 0,
    });
    withdrawalApi.banks.mockResolvedValue([]);
    withdrawalApi.bankAccounts.mockResolvedValue([]);
    withdrawalApi.settings.mockResolvedValue({
      enabled: false,
      minimumAmountMinor: 10_000,
      maximumAmountMinor: 100_000_000,
      dailyLimitMinor: 100_000_000,
      manualApprovalRequired: true,
      twoPersonThresholdMinor: null,
      payoutLiveEnabled: false,
    });
    withdrawalApi.list.mockResolvedValue([]);
  });

  it("shows the payment QR and bank details inside the wallet page", async () => {
    api.topup.mockResolvedValue({
      id: "topup-1",
      orderCode: "123456",
      amountMinor: 10_000,
      status: "PENDING",
      checkoutUrl: "https://payos.example/checkout",
      qrPayload: "payos-qr-payload",
      bankBin: "970436",
      bankAccountNumber: "0123456789",
      bankAccountName: "TINH HOA VIET",
      transferDescription: "THV 123456",
      createdAt: "2026-10-26T00:00:00Z",
      expiresAt: "2026-10-26T01:00:00Z",
      paidAt: null,
    });

    renderWorkspace();
    fireEvent.change(await screen.findByLabelText(/Số tiền cần nạp/), {
      target: { value: "10000" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Nạp tiền" }));

    expect(
      await screen.findByRole("heading", {
        name: /Quét mã để nạp/,
      }),
    ).toBeTruthy();
    expect(screen.getByRole("img", { name: /Mã QR thanh toán/ })).toBeTruthy();
    expect(screen.getByText("TINH HOA VIET")).toBeTruthy();
    expect(screen.getByText("0123456789")).toBeTruthy();
    expect(screen.getByText("THV 123456")).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: /PayOS|Mở cổng|Tiếp tục nạp/ }),
    ).toBeNull();
  });

  it("keeps a pending top-up out of posted history and pages through refunds", async () => {
    const transactions = Array.from({ length: 11 }, (_, index) => ({
      id: "journal-" + index,
      kind: index === 10 ? "REVERSAL" : "PAYMENT",
      description: index === 10 ? "Hoàn phí" : "Thanh toán phí",
      walletDelta: index === 10 ? 100_000 : -10_000,
      balanceAfter: index * 10_000,
      createdAt: "2026-11-27T09:04:00Z",
    }));
    api.summary.mockResolvedValue({
      ...summary,
      transactions,
      topups: [
        {
          id: "pending",
          orderCode: "WAIT-1",
          status: "PENDING",
          amountMinor: 100_000,
          expiresAt: "2026-11-28T09:10:00Z",
        },
      ],
    });
    renderWorkspace();
    const history = within(
      await screen.findByRole("region", { name: "Lịch sử thu chi" }),
    );
    expect(history.getAllByRole("listitem")).toHaveLength(10);
    expect(history.getAllByText(/-10\.000/)).toHaveLength(10);
    expect(history.queryByText(/WAIT-1/)).toBeNull();
    fireEvent.click(history.getByRole("button", { name: "Trang sau" }));
    expect(history.getAllByRole("listitem")).toHaveLength(1);
    expect(history.getByText(/journal-10/)).toBeTruthy();
    expect(history.getByText(/Đã ghi sổ/)).toBeTruthy();
    expect(history.getByText(/\+100\.000/)).toBeTruthy();
    expect(history.getByText("Hoàn phí")).toBeTruthy();
    fireEvent.click(history.getByRole("button", { name: "Trang trước" }));
    expect(history.getByText(/journal-0/)).toBeTruthy();
    expect(api.summary).toHaveBeenCalledTimes(1);
  });

  it("does not offer wallet top-ups to a super admin", async () => {
    auth.user = { id: "admin-1", roles: ["SUPER_ADMIN"] };

    renderWorkspace();

    expect(await screen.findByText("Ví quản trị")).toBeTruthy();
    expect(screen.queryByLabelText("Số tiền (VNĐ)")).toBeNull();
    expect(screen.queryByRole("button", { name: "Nạp tiền" })).toBeNull();
  });

  it("distinguishes pending, confirming, paid, and expired wallet top-ups", async () => {
    const expiresAt = "2026-11-27T09:10:00Z";
    const paidAt = "2026-11-27T09:04:00Z";
    api.summary.mockResolvedValue({
      ...summary,
      topups: ["PENDING", "PROCESSING", "PAID", "EXPIRED"].map((status) => ({
        id: status,
        orderCode: `TOPUP-${status}`,
        amountMinor: 10_000,
        status,
        expiresAt,
        paidAt: status === "PAID" ? paidAt : null,
      })),
    });
    renderWorkspace();
    const history = await screen.findByRole("region", {
      name: "Các lần nạp gần đây",
    });
    expect(within(history).getByText("Chờ thanh toán")).toBeDefined();
    expect(within(history).getByText("Đang xác nhận thanh toán")).toBeDefined();
    const paid = within(history).getByText("Đã nạp thành công").closest("li");
    const expired = within(history).getByText("Đã hết hạn").closest("li");
    expect(paid?.querySelector("time")?.dateTime).toBe(paidAt);
    expect(expired?.querySelector("time")?.dateTime).toBe(expiresAt);
    expect(expired?.querySelector("button")).toBeNull();
  });
});
