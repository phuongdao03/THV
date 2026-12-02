import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { CertificateList } from "./certificate-list";

const list = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/client", () => ({ certificateApi: { list } }));

function renderPage(page: number) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <CertificateList page={page} />
    </QueryClientProvider>,
  );
}

it("shows the dossier code and opens the next page", async () => {
  list.mockResolvedValue({
    data: [
      {
        id: "certificate-1",
        status: "ACTIVE",
        certificateNumber: "THV-0001",
        dossierCode: "THV-2026-CASE00001",
        assetTitle: "Tác phẩm đã xác lập",
        categoryName: "Văn hóa",
        currentVersionNo: 1,
      },
    ],
    meta: { total: 13 },
  });
  renderPage(1);

  expect(await screen.findByText("THV-2026-CASE00001")).toBeDefined();
  expect(
    screen.getByRole("link", { name: "Trang sau" }).getAttribute("href"),
  ).toBe("?page=2");
  expect(screen.queryByRole("link", { name: "Trang trước" })).toBeNull();
});

it("recovers a saved URL after the last available page changes", async () => {
  list.mockResolvedValue({ data: [], meta: { total: 13 } });
  renderPage(3);

  const link = await screen.findByRole("link", { name: "Đến trang 2" });
  expect(link.getAttribute("href")).toBe("?page=2");
});

it("filters certificates by dossierId and allows clearing the filter", async () => {
  list.mockResolvedValue({
    data: [],
    meta: { total: 0 },
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CertificateList
        dossierId="9155dbf5-bb3e-449d-8bf0-9572cc642cac"
        page={1}
      />
    </QueryClientProvider>,
  );

  expect(
    await screen.findByText("Chưa có bằng xác lập cho hồ sơ này"),
  ).toBeDefined();
  expect(list).toHaveBeenCalledWith(
    1,
    12,
    "9155dbf5-bb3e-449d-8bf0-9572cc642cac",
  );
  expect(
    screen
      .getByRole("link", { name: "Xem tất cả bằng xác lập" })
      .getAttribute("href"),
  ).toBe("/certificates");
});
