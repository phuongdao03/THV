import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { WalletWithdrawalWorkspace } from "./wallet-withdrawal-workspace";

const { affiliateApi, withdrawalApi } = vi.hoisted(() => ({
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
}));

vi.mock("@/lib/api/client", () => ({ affiliateApi, withdrawalApi }));
vi.mock("@/lib/auth/user-context", () => ({
  useAuthUser: () => ({ id: "user-1", roles: ["USER"] }),
}));

function renderWorkspace(
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
) {
  return render(
    <QueryClientProvider client={client}>
      <WalletWithdrawalWorkspace />
    </QueryClientProvider>,
  );
}

describe("WalletWithdrawalWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    affiliateApi.me.mockResolvedValue({
      referralCode: "THV-ABC123",
      referralUrl: "https://example.test/r/THV-ABC123",
      status: "ACTIVE",
      clickCount: 0,
      attributedUserCount: 0,
      createdAt: "2026-11-05T00:00:00Z",
      pendingCommissionMinor: 0,
      onHoldCommissionMinor: 0,
      availableBalanceMinor: 25_000,
      reservedBalanceMinor: 0,
      lifetimeEarnedMinor: 25_000,
      totalWithdrawnMinor: 0,
      totalReversedMinor: 0,
    });
    withdrawalApi.banks.mockResolvedValue([
      { bankBin: "970436", bankName: "Vietcombank" },
    ]);
    withdrawalApi.bankAccounts.mockResolvedValue([
      {
        id: "bank-1",
        bankBin: "970436",
        bankName: "Vietcombank",
        accountNumberMasked: "••••6789",
        accountName: "NGUYEN VAN A",
        verificationStatus: "VERIFIED",
        isDefault: true,
        isActive: true,
      },
    ]);
    withdrawalApi.settings.mockResolvedValue({
      enabled: true,
      minimumAmountMinor: 10_000,
      maximumAmountMinor: 100_000_000,
      dailyLimitMinor: 100_000_000,
      dailyCountLimit: 3,
      feeMode: "NONE",
      feeValue: 0,
      manualApprovalRequired: true,
      twoPersonThresholdMinor: null,
      payoutLiveEnabled: false,
    });
    withdrawalApi.list.mockResolvedValue([]);
    withdrawalApi.create.mockResolvedValue({
      id: "withdrawal-1",
      providerReference: "WD-001",
      bankNameSnapshot: "Vietcombank",
      accountNumberMasked: "••••6789",
      amountMinor: 20_000,
      feeMinor: 0,
      netAmountMinor: 20_000,
      status: "PENDING_REVIEW",
      createdAt: "2026-11-05T00:00:00Z",
      approvedAt: null,
      rejectedAt: null,
      succeededAt: null,
      rejectionReason: null,
    });
  });

  it("requests a withdrawal from available commission and shows review status", async () => {
    renderWorkspace();

    expect(
      await within(
        screen.getByRole("region", { name: "Hoa hồng có thể rút" }),
      ).findByText(/25\.000/),
    ).toBeTruthy();
    fireEvent.change(await screen.findByLabelText("Số tiền muốn rút (đồng)"), {
      target: { value: "20000" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra yêu cầu" }));
    const review = screen.getByRole("dialog", { name: "Kiểm tra yêu cầu rút" });
    expect(within(review).getByText("Dự kiến thực nhận")).toBeTruthy();
    expect(withdrawalApi.create).not.toHaveBeenCalled();
    fireEvent.click(
      within(review).getByRole("button", { name: "Gửi yêu cầu rút" }),
    );

    await waitFor(() =>
      expect(withdrawalApi.create).toHaveBeenCalledWith(
        "bank-1",
        20_000,
        expect.any(String),
      ),
    );
    expect(await screen.findByText(/Chờ xét duyệt/)).toBeTruthy();
    expect(
      screen.getAllByText(/không tự động chuyển tiền/).length,
    ).toBeGreaterThan(0);
  });

  it("reuses the request key when the same amount is retyped after a timeout", async () => {
    withdrawalApi.create.mockRejectedValueOnce(new Error("timeout"));
    renderWorkspace();
    const input = await screen.findByLabelText("Số tiền muốn rút (đồng)");
    const review = screen.getByRole("button", { name: "Kiểm tra yêu cầu" });
    fireEvent.change(input, { target: { value: "20000" } });
    fireEvent.click(review);
    const send = screen.getByRole("button", { name: "Gửi yêu cầu rút" });
    fireEvent.click(send);
    fireEvent.click(send);
    await screen.findByText(/Kiểm tra trạng thái trong lịch sử/);
    expect(withdrawalApi.create).toHaveBeenCalledTimes(1);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.change(input, { target: { value: "20000" } });
    fireEvent.click(review);
    fireEvent.click(screen.getByRole("button", { name: "Gửi yêu cầu rút" }));
    await screen.findByText(/Chờ xét duyệt/);
    expect(withdrawalApi.create).toHaveBeenCalledTimes(2);
    expect(withdrawalApi.create.mock.calls[1]).toEqual(
      withdrawalApi.create.mock.calls[0],
    );
  });

  it("blocks confirmation when the receiving account disappears during review", async () => {
    const client = new QueryClient();
    renderWorkspace(client);
    fireEvent.change(await screen.findByLabelText("Số tiền muốn rút (đồng)"), {
      target: { value: "20000" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra yêu cầu" }));
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByText(/6789/)).toBeTruthy();
    client.setQueryData(["wallet", "bank-accounts", "user-1"], []);
    await dialog.findByText(/Tài khoản nhận tiền đã thay đổi/);
    const send = dialog.getByRole("button", { name: "Gửi yêu cầu rút" });
    expect(send.hasAttribute("disabled")).toBe(true);
    fireEvent.click(send);
    expect(withdrawalApi.create).not.toHaveBeenCalled();
  });

  it("does not allow requests while withdrawals are disabled", async () => {
    withdrawalApi.settings.mockResolvedValue({
      enabled: false,
      minimumAmountMinor: 10_000,
      maximumAmountMinor: 100_000_000,
      dailyLimitMinor: 100_000_000,
      dailyCountLimit: 3,
      feeMode: "NONE",
      feeValue: 0,
      manualApprovalRequired: true,
      twoPersonThresholdMinor: null,
      payoutLiveEnabled: false,
    });
    renderWorkspace();

    expect(await screen.findByText(/chưa được mở/)).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Kiểm tra yêu cầu" }),
    ).toBeNull();
  });

  it("shows loading and retry states when the bank catalog fails", async () => {
    withdrawalApi.banks.mockRejectedValueOnce(new Error("Unavailable"));
    renderWorkspace();
    expect(screen.getByText("Đang tải tài khoản ngân hàng…")).toBeTruthy();
    const bankPanel = within(
      screen.getByRole("region", { name: "Tài khoản ngân hàng" }),
    );
    expect((await bankPanel.findByRole("alert")).textContent).toContain(
      "Chưa tải được thông tin ngân hàng.",
    );
    fireEvent.click(bankPanel.getByRole("button", { name: "Tải lại" }));
    await waitFor(() => expect(bankPanel.queryByRole("alert")).toBeNull());
    expect(
      bankPanel
        .getByRole("button", { name: "Chọn ngân hàng" })
        .hasAttribute("disabled"),
    ).toBe(false);
  });
});
