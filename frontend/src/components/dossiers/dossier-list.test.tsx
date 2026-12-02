import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DossierList } from "@/components/dossiers/dossier-list";

const listMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api/client", () => ({
  dossierApi: { list: listMock },
}));

describe("DossierList", () => {
  it("shows a rotating progress indicator while loading on a phone", () => {
    listMock.mockReturnValue(new Promise(() => undefined));
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <DossierList page={1} pageSize={10} />
      </QueryClientProvider>,
    );

    expect(screen.getByRole("status").getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector(".thv-loading-spinner")).not.toBeNull();
  });

  it("renders filtered dossier records with status and next action", async () => {
    listMock.mockResolvedValue({
      success: true,
      data: [
        {
          id: "9155dbf5-bb3e-449d-8bf0-9572cc642cac",
          code: "CNS-2026-ABCDEF123456",
          ownerUserId: "c57912cc-714c-4ab5-9fd9-1c5b38cd902b",
          organizationId: null,
          categoryId: "4d28db19-1507-5a45-a50d-cd0aa83029ec",
          title: "Bộ nhận diện CNS",
          slug: null,
          summary: "Hồ sơ quyền sở hữu.",
          status: "NEEDS_SUPPLEMENT",
          visibility: "PRIVATE",
          currentVersionNo: 0,
          submittedAt: "2026-07-30T08:00:00Z",
          createdAt: "2026-07-31T08:00:00Z",
          updatedAt: "2026-07-31T08:00:00Z",
          canEdit: true,
        },
      ],
      meta: { requestId: "test", page: 1, pageSize: 10, total: 1 },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <DossierList page={1} pageSize={10} status="NEEDS_SUPPLEMENT" />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Bộ nhận diện CNS")).toBeDefined();
    expect(screen.getByText("Đã gửi 30/07/2026")).toBeDefined();
    expect(screen.getByText("Cần bổ sung")).toBeDefined();
    expect(screen.getByText("Việc tiếp theo: Cần bổ sung hồ sơ")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Tiếp tục hoàn thiện" })
        .getAttribute("href"),
    ).toBe("/dossiers/9155dbf5-bb3e-449d-8bf0-9572cc642cac");
    expect(listMock).toHaveBeenCalledWith({
      page: 1,
      pageSize: 10,
      status: "NEEDS_SUPPLEMENT",
    });
  });

  it("guides a filtered empty result back to all dossiers", async () => {
    listMock.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 10, total: 0 },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <DossierList page={1} pageSize={10} status="NEEDS_SUPPLEMENT" />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText("Không có hồ sơ ở trạng thái này"),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Xem tất cả hồ sơ" })
        .getAttribute("href"),
    ).toBe("/dossiers");
  });

  it("recovers an out-of-range page without losing the status filter", async () => {
    listMock.mockResolvedValue({
      data: [],
      meta: { page: 4, pageSize: 10, total: 11 },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <DossierList page={4} pageSize={10} status="NEEDS_SUPPLEMENT" />
      </QueryClientProvider>,
    );

    const link = await screen.findByRole("link", { name: "Đến trang 2" });
    expect(link.getAttribute("href")).toBe("?status=NEEDS_SUPPLEMENT&page=2");
  });
});
