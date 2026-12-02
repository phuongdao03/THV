import { expect, test } from "@playwright/test";

test("campaign reports show the selected schedule and reported metrics after refresh", async ({
  context,
  page,
}) => {
  await context.addCookies([
    {
      name: "cns_access",
      value: "e2e-access",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
  const envelope = (data: unknown) => ({
    success: true,
    data,
    meta: { requestId: "advertising-metrics" },
  });
  const campaign = {
    id: "campaign-1",
    placementCode: "FEATURED_DOSSIER",
    placementName: "Hồ sơ nổi bật",
    status: "SCHEDULED",
    creativeTitle: "Giới thiệu làng nghề",
    paymentStatus: "PAID",
    bookingStartAt: "2026-12-01T08:00:00Z",
    bookingEndAt: "2026-12-03T08:00:00Z",
    deliveryCount: 0,
  };
  let hasData = false;
  await page.route("**/api/v1/advertising/campaigns", (route) =>
    route.fulfill({ json: envelope([campaign]) }),
  );
  await page.route("**/advertising/campaigns/campaign-1/metrics", (route) =>
    route.fulfill({
      json: envelope({
        campaignId: campaign.id,
        deliveryCount: hasData ? 30 : 0,
        validImpressions: hasData ? 20 : 0,
        validClicks: hasData ? 1 : 0,
        ctrBasisPoints: hasData ? 500 : 0,
      }),
    }),
  );

  await page.goto("/advertising");
  const trigger = page.getByRole("button", { name: "Xem hiệu quả" });
  await trigger.press("Enter");
  const report = page.getByRole("region", { name: "Hiệu quả chiến dịch" });
  await expect(report.getByRole("heading")).toBeFocused();
  await expect(report.getByText(campaign.creativeTitle)).toBeVisible();
  await expect(report.getByText("Bắt đầu theo lịch")).toBeVisible();
  await expect(report.getByText("Chưa có dữ liệu")).toBeVisible();
  hasData = true;
  await report.getByRole("button", { name: "Tải lại báo cáo" }).click();
  await expect(report.getByText(/^5\s*%$/)).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
  await report.getByRole("button", { name: "Đóng" }).click();
  await expect(trigger).toBeFocused();
});
