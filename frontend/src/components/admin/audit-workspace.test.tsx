import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { AuditWorkspace } from "@/components/admin/audit-workspace";
import { auditApi } from "@/lib/api/client";

vi.mock("@/lib/api/client", () => ({
  auditApi: {
    list: vi.fn(async () => ({
      success: true,
      data: [
        {
          id: "audit-1",
          actorUserId: null,
          actorType: "SERVICE",
          actorService: "certificate-worker",
          action: "certificate.version.approved",
          resourceType: "certificate",
          resourceId: "71a340d3-f813-3e7e-53aa-7495ba56a269",
          before: null,
          after: { status: "ACTIVE" },
          requestId: "request-1",
          integrityStatus: "VERIFIED",
          retentionUntil: "2033-08-01T00:00:00Z",
          createdAt: "2026-08-11T02:00:00Z",
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1 },
    })),
    checkIntegrity: vi.fn(async () => ({
      scanned: 10,
      total: 10,
      isComplete: true,
      counts: {
        VERIFIED: 9,
        TAMPERED: 1,
        UNSEALED: 0,
        KEY_UNAVAILABLE: 0,
      },
    })),
  },
}));

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {children}
    </QueryClientProvider>
  );
}

describe("AuditWorkspace", () => {
  it("presents an operational history without exposing internal role or storage details", async () => {
    render(<AuditWorkspace />, { wrapper: Wrapper });

    expect(await screen.findByText("Lịch sử vận hành")).toBeDefined();
    expect(screen.getByText("Tính toàn vẹn bản ghi")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Tải báo cáo CSV" })
        .getAttribute("href"),
    ).toContain("/api/v1/admin/audit/exports.csv");
    expect(
      (await screen.findAllByText("Đã kiểm chứng")).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText(/REVIEWER|COUNCIL|database|schema/i)).toBeNull();
  });

  it("applies task-oriented filters and reports integrity exceptions", async () => {
    const user = userEvent.setup();
    render(<AuditWorkspace />, { wrapper: Wrapper });

    await screen.findAllByText("Đã kiểm chứng");
    await user.selectOptions(
      screen.getByLabelText("Loại hoạt động"),
      "dossier.approved",
    );
    await waitFor(() =>
      expect(auditApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ action: "dossier.approved" }),
      ),
    );

    await user.click(screen.getByRole("button", { name: "Kiểm tra ngay" }));
    expect(await screen.findByText("1 bản ghi cần xử lý")).toBeDefined();
    expect(auditApi.checkIntegrity).toHaveBeenCalledWith(10_000);
  });

  it("does not present a bounded integrity scan as a complete result", async () => {
    vi.mocked(auditApi.checkIntegrity).mockResolvedValueOnce({
      scanned: 10,
      total: 20,
      isComplete: false,
      counts: {
        VERIFIED: 10,
        TAMPERED: 0,
        UNSEALED: 0,
        KEY_UNAVAILABLE: 0,
      },
    });
    const user = userEvent.setup();
    render(<AuditWorkspace />, { wrapper: Wrapper });

    await user.click(
      await screen.findByRole("button", { name: "Kiểm tra ngay" }),
    );
    expect(
      await screen.findByText("Phạm vi kiểm tra chưa đầy đủ (10/20 bản ghi)"),
    ).toBeDefined();
    expect(screen.queryByText("Không phát hiện bất thường")).toBeNull();
  });

  it("shows a human-readable event without exposing technical identifiers", async () => {
    render(<AuditWorkspace />, { wrapper: Wrapper });

    const summary = await screen.findByTestId("audit-row-summary");
    expect(summary.textContent).toContain("Đã phê duyệt bằng xác lập");
    expect(
      screen.getAllByText("Hệ thống cấp bằng xác lập").length,
    ).toBeGreaterThan(0);
    expect(summary.textContent).not.toContain(
      "71a340d3-f813-3e7e-53aa-7495ba56a269",
    );

    expect(screen.queryByText("Chi tiết kỹ thuật")).toBeNull();
    expect(screen.queryByText("Thông tin kỹ thuật")).toBeNull();
    expect(screen.queryByTestId("audit-row-technical-details")).toBeNull();
    expect(screen.queryByText("request-1")).toBeNull();
  });

  it("uses single-column audit cards on mobile instead of compressing the table", async () => {
    render(<AuditWorkspace />, { wrapper: Wrapper });

    const desktopTable = await screen.findByTestId("audit-desktop-table");
    expect(desktopTable.className).toContain("hidden");
    expect(desktopTable.className).toContain("md:block");

    const mobileList = screen.getByTestId("audit-mobile-list");
    expect(mobileList.className).toContain("md:hidden");
    expect(mobileList.querySelectorAll("table").length).toBe(0);

    const mobileRow = screen.getByTestId("audit-mobile-row");
    expect(mobileRow.tagName).toBe("ARTICLE");
    expect(mobileRow.textContent).toContain("Đã phê duyệt bằng xác lập");
    expect(mobileRow.textContent).toContain("Hệ thống cấp bằng xác lập");
    expect(mobileRow.textContent).not.toContain(
      "71a340d3-f813-3e7e-53aa-7495ba56a269",
    );
    expect(mobileRow.textContent).not.toContain("request-1");
  });

  it("describes account and invitation changes instead of generic change records", async () => {
    vi.mocked(auditApi.list).mockResolvedValueOnce({
      success: true,
      data: [
        {
          id: "audit-account",
          actorUserId: "admin-1",
          actorType: "USER",
          actorService: null,
          action: "admin.user.status_changed",
          resourceType: "user",
          resourceId: "user-1",
          before: { status: "ACTIVE" },
          after: { status: "SUSPENDED" },
          requestId: "request-account",
          integrityStatus: "VERIFIED",
          retentionUntil: null,
          createdAt: "2026-09-01T03:59:44Z",
        },
        {
          id: "audit-invite",
          actorUserId: "admin-1",
          actorType: "USER",
          actorService: null,
          action: "admin.staff_invitation.created",
          resourceType: "staff_invitation",
          resourceId: "invite-1",
          before: null,
          after: { role: "MODERATOR" },
          requestId: "request-invite",
          integrityStatus: "VERIFIED",
          retentionUntil: null,
          createdAt: "2026-09-01T04:00:00Z",
        },
      ],
      meta: { page: 1, pageSize: 20, total: 2 },
    });

    render(<AuditWorkspace />, { wrapper: Wrapper });

    expect(await screen.findAllByText("Đã khóa tài khoản")).toHaveLength(2);
    expect(screen.getAllByText("Đã gửi lời mời Người kiểm duyệt")).toHaveLength(
      2,
    );
    expect(screen.queryByText("Đã ghi nhận thay đổi tài khoản")).toBeNull();
  });

  it("explains public certificate checks in business language", async () => {
    vi.mocked(auditApi.list).mockResolvedValueOnce({
      success: true,
      data: [
        {
          id: "audit-verification",
          actorUserId: null,
          actorType: "ANONYMOUS",
          actorService: null,
          action: "public.verification.completed",
          resourceType: "certificate_verification",
          resourceId: "certificate-1",
          before: null,
          after: { certificate_number: "CNS-2026-0001", status: "VALID" },
          requestId: "request-verification",
          integrityStatus: "VERIFIED",
          retentionUntil: null,
          createdAt: "2026-09-01T04:00:00Z",
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1 },
    });

    render(<AuditWorkspace />, { wrapper: Wrapper });

    expect(
      await screen.findAllByText("Đã kiểm tra bằng xác lập công khai"),
    ).toHaveLength(2);
    expect(screen.getAllByText(/CNS-2026-0001/)).toHaveLength(2);
    expect(screen.getAllByText(/Tra cứu bằng xác lập/)).toHaveLength(2);
    expect(screen.getAllByText("Hợp lệ")).toHaveLength(2);
    expect(
      (await screen.findByTestId("audit-row-summary")).textContent,
    ).not.toContain("public.verification.completed");
    expect(screen.queryByTestId("audit-row-technical-details")).toBeNull();
  });

  it("shows publication as the business outcome", async () => {
    vi.mocked(auditApi.list).mockResolvedValueOnce({
      success: true,
      data: [
        {
          id: "audit-published",
          actorUserId: "admin-1",
          actorType: "USER",
          actorService: null,
          action: "public_work.published",
          resourceType: "public_work",
          resourceId: "work-1",
          before: null,
          after: {
            title: "Video chào mừng Tinh hoa Việt",
            publication_status: "PUBLISHED",
          },
          requestId: "request-published",
          integrityStatus: "VERIFIED",
          retentionUntil: null,
          createdAt: "2026-09-01T04:00:00Z",
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1 },
    });

    render(<AuditWorkspace />, { wrapper: Wrapper });

    expect(await screen.findAllByText("Đã công bố")).toHaveLength(2);
    expect(
      screen.getAllByText(/Tác phẩm công khai · Video chào mừng/),
    ).toHaveLength(2);
  });

  it("recovers from an audit list error without rendering a nested main landmark", async () => {
    vi.mocked(auditApi.list).mockRejectedValueOnce(
      new Error("audit unavailable"),
    );
    const user = userEvent.setup();
    render(<AuditWorkspace />, { wrapper: Wrapper });

    expect(screen.queryByRole("main")).toBeNull();
    const retry = await screen.findByRole("button", { name: "Thử lại" });
    await user.click(retry);
    expect(await screen.findByText("Lịch sử vận hành")).toBeDefined();
    expect(await screen.findAllByText("Đã kiểm chứng")).toHaveLength(2);
  });
});
