import { expect, test } from "@playwright/test";

const tiers = [
  { tier: "MEMBER", label: "Thành viên", cardLabel: "Đồng" },
  { tier: "COMPANION", label: "Đồng hành", cardLabel: "Vàng" },
  { tier: "PRESTIGE", label: "Tinh hoa", cardLabel: "Kim cương" },
] as const;

for (const { tier, label, cardLabel } of tiers) {
  test(`${label} card fits requested viewports and enforces room access`, async ({
    page,
    context,
  }, info) => {
    await context.addCookies([
      {
        name: "cns_access",
        value: "e2e-access",
        domain: "127.0.0.1",
        path: "/",
        httpOnly: true,
      },
      {
        name: "cns_refresh",
        value: "e2e-refresh",
        domain: "127.0.0.1",
        path: "/",
        httpOnly: true,
      },
      { name: "cns_csrf", value: "e2e-csrf", domain: "127.0.0.1", path: "/" },
    ]);
    const envelope = (data: unknown) => ({
      success: true,
      data,
      meta: { request_id: "membership-e2e-fixture" },
    });
    await page.route("**/api/v1/memberships/me", (route) =>
      route.fulfill({
        json: envelope({
          tier,
          memberNumber: "THV-123456789ABC",
          status: tier === "MEMBER" ? "FREE" : "ACTIVE",
          expiresAt: tier === "MEMBER" ? null : "2030-12-31T00:00:00Z",
          plans: [],
          purchases: [],
        }),
      }),
    );
    const sentRequests: Array<{ body: string; clientMessageId: string }> = [];
    await page.route("**/api/v1/community/chat/*/messages*", (route) => {
      if (route.request().method() !== "POST") {
        return route.fulfill({
          json: envelope({ items: [], hasMore: false, nextCursor: null }),
        });
      }
      const input = route.request().postDataJSON();
      sentRequests.push(input);
      if (sentRequests.length === 1) {
        return route.fulfill({ status: 503, json: { success: false } });
      }
      return route.fulfill({
        json: envelope({
          id: "chat-message",
          displayName: "Hội viên Tinh Hoa Việt",
          avatarUrl: null,
          body: input.body,
          tier: "PRESTIGE",
          createdAt: "2026-11-20T02:00:00Z",
          editedAt: null,
          isAdmin: false,
          canEdit: true,
          canRemove: true,
        }),
      });
    });
    await page.route("**/api/v1/community/chat/*/access", (route) =>
      route.fulfill({
        json: envelope({
          room: "PRESTIGE",
          allowed: tier === "PRESTIGE",
          source: tier === "PRESTIGE" ? "TIER" : "NONE",
        }),
      }),
    );
    await page.route("**/api/v1/wallet", (route) =>
      route.fulfill({
        json: envelope({
          balanceMinor: 0,
          currency: "VND",
          provider: "mock",
          transactions: [],
          topups: [],
        }),
      }),
    );
    await page.goto("/membership");
    const card = page.getByRole("article", {
      name: new RegExp(`Thẻ ${cardLabel} của`),
    });
    await expect(card).toBeVisible();
    await expect(card).toContainText("THV-123456789ABC");
    await expect(
      page.getByText(/Tổng điểm|Số dư Affiliate|Tổng hoá đơn/),
    ).toHaveCount(0);
    for (const width of [360, 375, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 950 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await expect(card).toBeVisible();
      if (width === 390 || width === 1440)
        await card.screenshot({
          path: info.outputPath(`card-${tier}-${width}.png`),
        });
      if (width === 390 || width === 1440)
        await page.screenshot({
          path: info.outputPath(`membership-${tier}-${width}.png`),
          fullPage: true,
        });
      if (width === 390) {
        const roomNavigation = page.getByRole("navigation", {
          name: "Các phòng hội viên",
        });
        await roomNavigation.scrollIntoViewIfNeeded();
        for (const button of await roomNavigation.getByRole("button").all()) {
          const bounds = await button.boundingBox();
          expect(bounds?.width).toBeGreaterThanOrEqual(80);
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
          expect(bounds?.height).toBeLessThan(100);
        }
        await roomNavigation.screenshot({
          path: info.outputPath(`rooms-${tier}-390.png`),
        });
      }
    }
    await page.getByRole("button", { name: "Phòng Tinh hoa" }).click();
    if (tier !== "PRESTIGE") {
      await expect(
        page.getByText(/Phòng này dành cho hạng Kim cương trở lên/),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Gửi tin nhắn" }),
      ).toHaveCount(0);
    } else {
      await page.setViewportSize({ width: 390, height: 530 });
      const composer = page.getByRole("textbox", { name: /Tin nhắn/ });
      await expect(composer).toBeVisible();
      await composer.fill("Xin chào phòng Tinh hoa");
      await expect(composer).toBeInViewport();
      await page.getByRole("button", { name: "Gửi tin nhắn" }).click();
      await expect(composer).toHaveValue("Xin chào phòng Tinh hoa");
      await page.getByRole("button", { name: "Thử gửi lại" }).click();
      await expect(
        page.getByText("Xin chào phòng Tinh hoa", { exact: true }),
      ).toHaveCount(1);
      await expect(composer).toHaveValue("");
      expect(sentRequests).toHaveLength(2);
      expect(sentRequests[0]).toEqual(sentRequests[1]);
      expect(sentRequests[0]?.clientMessageId).toMatch(/^[a-f0-9-]{36}$/);
      await page.screenshot({ path: info.outputPath("chat-retry-390.png") });
    }
    await page.goto("/wallet?returnTo=%2Fmembership");
    await expect(
      page.getByRole("main").getByRole("heading", { name: "Ví của tôi" }),
    ).toBeVisible();
    await expect(page.getByText(/Môi trường thử nghiệm/)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Quay lại khoản cần thanh toán" }),
    ).toHaveAttribute("href", "/membership");
  });
}

test("renewal waits for a fresh quote when a voucher expires", async ({
  page,
  context,
}) => {
  await context.addCookies(
    ["access", "refresh", "csrf", "e2e_persona"].map((name) => ({
      name: "cns_" + name,
      value: name === "e2e_persona" ? "applicant" : "e2e-" + name,
      domain: "127.0.0.1",
      path: "/",
    })),
  );
  const plan = {
    id: "plan-1",
    tier: "COMPANION",
    name: "Thẻ Đồng hành",
    amountMinor: 50000,
    durationDays: 30,
    active: true,
  };
  const envelope = (data: unknown) => ({
    success: true,
    data,
    meta: { requestId: "renewal" },
  });
  await page.route("**/api/v1/memberships/me", (route) =>
    route.fulfill({
      json: envelope({
        tier: plan.tier,
        status: "ACTIVE",
        memberNumber: "THV-FIXTURE",
        expiresAt: "2030-01-01T00:00:00Z",
        plans: [plan],
        purchases: [],
      }),
    }),
  );
  await page.route("**/api/v1/checkout-vouchers/quote", (route) =>
    route.fulfill({
      json: envelope({
        vouchers: [
          {
            voucherId: "test",
            title: "Ưu đãi",
            discountVnd: 10000,
            payableVnd: 40000,
          },
        ],
      }),
    }),
  );
  let selections = 0;
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/api/v1/memberships/plans/plan-1/quote",
    async (route) => {
      const { renewalOptIn, voucherId } = route.request().postDataJSON();
      expect(renewalOptIn).toBe(true);
      if (voucherId && ++selections === 2) {
        await pending;
        return route.fulfill({
          status: 409,
          json: {
            success: false,
            error: { code: "VOUCHER_EXPIRED", message: "Ưu đãi đã hết hạn." },
          },
        });
      }
      return route.fulfill({
        json: envelope({
          planId: plan.id,
          kind: "RENEWAL",
          listPriceMinor: 50000,
          creditMinor: 0,
          amountDueMinor: voucherId ? 40000 : 50000,
          approvalRequired: false,
          durationDays: 30,
          expiresAt: "2030-01-31T00:00:00Z",
        }),
      });
    },
  );
  const purchases: unknown[] = [];
  await page.route("**/api/v1/memberships/plans/plan-1/purchases", (route) => {
    purchases.push(route.request().postDataJSON());
    return route.abort();
  });
  await page.goto("/membership");
  await page.getByRole("button", { name: "Gia hạn bằng ví" }).click();
  const dialog = page.getByRole("dialog", { name: "Xác nhận đăng ký thẻ" });
  const select = dialog.getByLabel("Chọn ưu đãi thanh toán");
  const confirm = dialog.getByRole("button", { name: "Thanh toán bằng ví" });
  await expect(confirm).toBeEnabled();
  await select.selectOption("test");
  await expect(dialog.getByText(/^40\.000/)).toBeVisible();
  await select.selectOption("");
  await expect(confirm).toBeEnabled();
  await select.selectOption("test");
  try {
    await expect(dialog.getByText(/Đang tính báo giá/)).toBeVisible();
    await expect(confirm).toBeDisabled();
  } finally {
    release();
  }
  await expect(
    dialog.getByRole("button", { name: "Thử lại báo giá" }),
  ).toBeVisible();
  await expect(confirm).toBeDisabled();
  await expect(dialog.getByText(/^40\.000/)).toHaveCount(0);
  await select.selectOption("");
  await expect(confirm).toBeEnabled();
  expect(purchases).toHaveLength(0);
});
