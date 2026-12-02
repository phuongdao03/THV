import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CmsWorkspace } from "@/components/admin/cms-workspace";

const cmsApi = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  publish: vi.fn(),
  listPages: vi.fn(),
  createPage: vi.fn(),
  publishPage: vi.fn(),
  listBanners: vi.fn(),
  createBanner: vi.fn(),
  publishBanner: vi.fn(),
  listCategories: vi.fn(),
  createCategory: vi.fn(),
}));

vi.mock("@/lib/api/client", () => ({ cmsApi }));
vi.mock("@/components/admin/public-work-editor", () => ({
  PublicWorkEditor: () => null,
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

describe("CmsWorkspace collection states", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cmsApi.list.mockResolvedValue({ data: [] });
    cmsApi.create.mockResolvedValue({});
    cmsApi.publish.mockResolvedValue({});
    cmsApi.listPages.mockResolvedValue([]);
    cmsApi.createPage.mockResolvedValue({});
    cmsApi.publishPage.mockResolvedValue({});
    cmsApi.listBanners.mockResolvedValue([]);
    cmsApi.createBanner.mockResolvedValue({});
    cmsApi.publishBanner.mockResolvedValue({});
    cmsApi.listCategories.mockResolvedValue([]);
    cmsApi.createCategory.mockResolvedValue({});
  });

  it("shows a retryable error and an empty state for posts", async () => {
    const user = userEvent.setup();
    cmsApi.list
      .mockRejectedValueOnce(new Error("temporary outage"))
      .mockResolvedValueOnce({ data: [] });
    render(<CmsWorkspace />, { wrapper: Wrapper });

    await user.click(screen.getByRole("button", { name: "Bài viết" }));
    expect(
      await screen.findByText("Không tải được danh sách bài viết."),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Chưa có bài viết nào.")).toBeDefined();
  });

  it("shows a retryable error and an empty state for categories", async () => {
    const user = userEvent.setup();
    cmsApi.listCategories
      .mockRejectedValueOnce(new Error("temporary outage"))
      .mockResolvedValueOnce([]);
    render(<CmsWorkspace />, { wrapper: Wrapper });

    await user.click(screen.getByRole("button", { name: "Danh mục" }));
    expect(await screen.findByText("Không tải được danh mục.")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Chưa có danh mục nào.")).toBeDefined();
  });
});
