import { expect, test } from "@playwright/test";

test.use({ timezoneId: "Asia/Ho_Chi_Minh" });

test("affiliate filters combine local month and status without another request", async ({
  page,
  context,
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
    {
      name: "cns_csrf",
      value: "e2e-csrf",
      domain: "127.0.0.1",
      path: "/",
      sameSite: "Lax",
    },
    {
      name: "cns_e2e_persona",
      value: "applicant",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);

  let calls = 0;
  const reply = (data: unknown) => ({
    json: { success: true, meta: { requestId: "affiliate-history" }, data },
  });
  await page.route("**/api/v1/affiliate/me", (route) =>
    route.fulfill(
      reply({
        referralCode: "THV8K2M4",
        referralUrl: "https://example.test/r/THV8K2M4",
        status: "ACTIVE",
        clickCount: 12,
        attributedUserCount: 4,
        createdAt: "2026-11-01T00:00:00Z",
        pendingCommissionMinor: 5000,
        onHoldCommissionMinor: 0,
        availableBalanceMinor: 0,
        reservedBalanceMinor: 0,
        lifetimeEarnedMinor: 3000,
        totalWithdrawnMinor: 0,
        totalReversedMinor: 3000,
      }),
    ),
  );
  await page.route("**/api/v1/affiliate/me/referrals**", (route) =>
    route.fulfill(reply([])),
  );
  await page.route("**/api/v1/affiliate/me/commissions**", (route) => {
    calls++;
    return route.fulfill(
      reply([
        {
          id: "dec",
          serviceCode: "ADVERTISING",
          commissionLevel: 1,
          commissionAmountMinor: 3000,
          status: "REVERSED",
          earnedAt: "2026-11-30T17:00:00Z",
        },
        {
          id: "nov",
          serviceCode: "MEMBERSHIP",
          commissionLevel: 1,
          commissionAmountMinor: 5000,
          status: "PENDING",
          earnedAt: "2026-11-30T16:59:59Z",
        },
      ]),
    );
  });
  await page.goto("/affiliate");
  const month = page.getByRole("combobox", { name: "Tháng ghi nhận" });
  const status = page.getByRole("combobox", { name: "Trạng thái hoa hồng" });
  const reversed = page
    .getByRole("listitem")
    .filter({ hasText: "Dịch vụ quảng cáo" });
  await month.selectOption("2026-11");
  await expect(reversed).toHaveCount(0);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Gói thành viên" }),
  ).toContainText("5.000");
  await status.selectOption("REVERSED");
  await expect(page.getByText(/Không có khoản phù hợp/)).toBeVisible();
  await month.selectOption("2026-12");
  await expect(reversed).toContainText("3.000");
  await expect(reversed).toContainText("Đã thu hồi");
  await expect(
    page.getByText("Tháng ghi nhận", { exact: false }).first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(calls).toBe(1);
});
