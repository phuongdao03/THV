import { expect, test } from "@playwright/test";

const mockApi = `http://127.0.0.1:${process.env.E2E_MOCK_PORT ?? 4010}`;
const paymentOrderId = "a255dbf5-bb3e-449d-8bf0-9572cc642cac";

test.beforeEach(async ({ context, request }) => {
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
  ]);
  await request.post(`${mockApi}/api/e2e/reset-payment-pending`);
});

for (const path of ["return", "cancel"]) {
  test(`payment ${path} waits for server confirmation across reload`, async ({
    page,
  }) => {
    const reference = "payos-provider-pending";
    await page.route(
      "**/api/v1/payment-orders/by-provider-reference?*",
      async (route) => {
        const params = new URL(route.request().url()).searchParams;
        expect(params.get("providerOrderId")).toBe(reference);
        await route.fulfill({
          json: { success: true, data: { id: paymentOrderId } },
        });
      },
    );
    const pending = page.getByRole("heading", { name: "Đang chờ xác nhận" });
    const paid = page.getByText("Thanh toán thành công", { exact: true });
    await page.goto(`/payments/${path}?id=${reference}&status=PAID&code=00`);
    await expect(pending).toBeVisible();
    await expect(paid).toHaveCount(0);
    await page.reload();
    await expect(pending).toBeVisible();
    await expect(paid).toHaveCount(0);

    if (path === "return") {
      // Simulate the provider's later confirmation for the same order.
      await page.route(
        `**/api/v1/payment-orders/${paymentOrderId}`,
        async (route) => {
          const response = await route.fetch();
          const body = await response.json();
          expect(body.data.providerOrderId).toBe(reference);
          await route.fulfill({
            response,
            json: {
              ...body,
              data: {
                ...body.data,
                status: "PAID",
                paidAt: "2026-08-30T08:03:00Z",
                checkoutUrl: null,
                qrPayload: null,
              },
            },
          });
        },
      );
      await expect(paid).toBeVisible({ timeout: 10000 });
      await expect(pending).toHaveCount(0);
    }
  });
}

test("applicant safely cancels a pending payment on mobile", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome");
  await page.goto(`/payments/${paymentOrderId}`);

  await expect(
    page.getByRole("heading", { name: "Đang chờ xác nhận" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hủy lần thanh toán" }).click();
  await page
    .getByLabel("Lý do hủy")
    .fill("Tôi cần kiểm tra lại thông tin hồ sơ");
  await page.getByRole("button", { name: "Xác nhận hủy" }).click();

  await expect(page.getByText("Đã hủy", { exact: true })).toBeVisible();
  await expect(page.getByText("Bạn đã hủy lần thanh toán này")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("withdrawal retry keeps the same key after retyping the amount", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "cns_e2e_persona",
      value: "applicant",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  const attempts: { key: string | null; body: unknown }[] = [];
  await page.route("**/api/v1/wallet/withdrawals", async (route) => {
    const request = route.request();
    if (request.method() !== "POST") return route.continue();
    attempts.push({
      key: await request.headerValue("idempotency-key"),
      body: request.postDataJSON(),
    });
    await route.abort("connectionreset");
  });
  await page.goto("/wallet");
  const amount = page.getByLabel("Số tiền muốn rút (đồng)");
  for (const value of ["100000", "100000", "200000"]) {
    await amount.fill("");
    await amount.fill(value);
    await page
      .getByRole("button", { name: "Kiểm tra yêu cầu", exact: true })
      .click();
    const dialog = page.getByRole("dialog", { name: "Kiểm tra yêu cầu rút" });
    await expect(dialog.getByText(/6789/)).toBeVisible();
    await expect(
      dialog.getByText(value === "100000" ? /^95\.000/ : /^195\.000/),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Gửi yêu cầu rút" }).click();
    await expect(dialog).toBeHidden();
    await expect(
      page.getByText(/Kiểm tra trạng thái trong lịch sử/),
    ).toBeVisible();
  }
  expect(attempts).toHaveLength(3);
  expect(attempts[0]?.key).toBeTruthy();
  expect(attempts[1]).toEqual(attempts[0]);
  expect(attempts[2]?.key).toBeTruthy();
  expect(attempts[2]?.key).not.toBe(attempts[0]?.key);
});

test("posted wallet history pages locally and handles an empty journal", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "cns_e2e_persona",
      value: "applicant",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  let empty = false;
  await page.route("**/api/v1/wallet", (route) =>
    route.fulfill({
      json: {
        success: true,
        meta: { requestId: "wallet-history" },
        data: {
          balanceMinor: 0,
          currency: "VND",
          provider: "mock",
          topups: [],
          transactions: empty
            ? []
            : Array.from({ length: 11 }, (_, index) => ({
                id: "journal-reference-0000000000000000000-" + index,
                kind: index === 10 ? "REVERSAL" : "PAYMENT",
                description: index === 10 ? "Hoàn phí" : "Thanh toán phí",
                walletDelta: index === 10 ? 100000 : -10000,
                balanceAfter: index * 10000,
                createdAt: "2026-11-27T09:04:00Z",
              })),
        },
      },
    }),
  );
  await page.goto("/wallet");
  const history = page.getByRole("region", { name: "Lịch sử thu chi" });
  await expect(history.getByRole("listitem")).toHaveCount(10);
  await history.getByRole("button", { name: "Trang sau" }).click();
  await expect(history.getByRole("heading")).toBeFocused();
  await expect(history.getByRole("listitem")).toHaveCount(1);
  await expect(history.getByText(/Đã ghi sổ.*-10$/)).toBeVisible();
  await expect(history.getByText(/\+100\.000/)).toBeVisible();
  expect(await history.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await history.getByRole("button", { name: "Trang trước" }).click();
  await expect(history.getByRole("listitem")).toHaveCount(10);
  empty = true;
  await page.reload();
  await expect(
    history.getByText(/Các khoản thu chi sẽ xuất hiện/),
  ).toBeVisible();
  await expect(history.getByRole("navigation")).toHaveCount(0);
});
