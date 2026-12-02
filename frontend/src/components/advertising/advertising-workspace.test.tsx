import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import type { AdvertisingCampaignSummary } from "@/lib/api/advertising-types";
import { AdvertisingWorkspace } from "./advertising-workspace";

const api = vi.hoisted(() => ({
  campaigns: vi.fn(),
  listWaitlist: vi.fn(),
  metrics: vi.fn(),
}));
vi.mock("@/lib/api/client", () => ({ advertisingApi: api }));

const campaign: AdvertisingCampaignSummary = {
  id: "campaign-1",
  dossierId: "dossier-1",
  packageId: "package-1",
  placementId: "placement-1",
  placementCode: "FEATURED_DOSSIER",
  placementName: "Hồ sơ nổi bật",
  purchaseContext: "AFTER_PUBLICATION",
  status: "ACTIVE",
  desiredStartAt: null,
  actualStartAt: "2026-11-01T08:00:00Z",
  actualEndAt: "2099-12-01T08:00:00Z",
  bookingStartAt: null,
  bookingEndAt: null,
  creativeTitle: "Chiến dịch làng nghề",
  imageUrl: null,
  creativeReviewStatus: "APPROVED",
  creativeReviewNote: null,
  paymentStatus: "PAID",
  deliveryCount: 0,
  createdAt: "2026-10-20T08:00:00Z",
};
const emptyMetrics = {
  campaignId: campaign.id,
  deliveryCount: 0,
  validImpressions: 0,
  validClicks: 0,
  ctrBasisPoints: 0,
  actualShareBasisPoints: 0,
  targetShareBasisPoints: 0,
  activeSeconds: 0,
};

beforeEach(() => {
  vi.resetAllMocks();
  api.campaigns.mockResolvedValue([campaign]);
  api.listWaitlist.mockResolvedValue([]);
});

function renderWorkspace() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AdvertisingWorkspace />
    </QueryClientProvider>,
  );
}

it("shows the reported campaign and leaves CTR unavailable before any impression", async () => {
  api.metrics.mockResolvedValue(emptyMetrics);
  const user = userEvent.setup();
  renderWorkspace();
  const trigger = await screen.findByRole("button", { name: "Xem hiệu quả" });
  await user.click(trigger);
  const report = screen.getByRole("region", { name: "Hiệu quả chiến dịch" });
  expect(document.activeElement).toBe(within(report).getByRole("heading"));
  expect(await within(report).findByText("Chưa có dữ liệu")).toBeDefined();
  expect(within(report).getByText(campaign.creativeTitle!)).toBeDefined();
  expect(within(report).getByText(campaign.placementName)).toBeDefined();
  expect(within(report).getByText("Bắt đầu phân phối")).toBeDefined();
  expect(
    within(report).getByText("Thời gian còn lại khi cập nhật"),
  ).toBeDefined();
  expect(
    within(report).getByText("Chưa ghi nhận lượt phân phối hoặc tương tác."),
  ).toBeDefined();
  await user.click(within(report).getByRole("button", { name: "Đóng" }));
  expect(document.activeElement).toBe(trigger);
});

it("retrieves the chosen campaign again and displays reported CTR after retry", async () => {
  api.metrics
    .mockRejectedValueOnce(new Error("temporary"))
    .mockResolvedValueOnce({
      ...emptyMetrics,
      deliveryCount: 23,
      validImpressions: 20,
      validClicks: 1,
      ctrBasisPoints: 500,
    });
  const user = userEvent.setup();
  renderWorkspace();
  await user.click(await screen.findByRole("button", { name: "Xem hiệu quả" }));
  const report = within(
    screen.getByRole("region", { name: "Hiệu quả chiến dịch" }),
  );
  expect(await report.findByRole("alert")).toBeDefined();
  await user.click(report.getByRole("button", { name: "Tải lại báo cáo" }));
  expect(await report.findByText(/^5\s*%$/)).toBeDefined();
  expect(api.metrics.mock.calls).toEqual([[campaign.id], [campaign.id]]);
});
