import { expect, test } from "@playwright/test";

const baseline = process.env.WALLET_EVIDENCE_BASELINE === "1";
const evidence = process.env.WALLET_EVIDENCE_DIR;
const vcb = {
  bankBin: "970436",
  bankName: "Ngân hàng TMCP Ngoại thương Việt Nam",
};
const mb = { bankBin: "970422", bankName: "Ngân hàng TMCP Quân đội" };
const defaultAccount = {
  ...vcb,
  id: "test-default",
  accountNumberMasked: "•••• 6789",
  accountName: "CHU TAI KHOAN MAU",
  isActive: true,
  isDefault: true,
  verificationStatus: "VERIFIED",
};

test("wallet banking layout and mock withdrawal", async ({
  page,
  context,
}, info) => {
  const envelope = (data: unknown) => ({
    success: true,
    data,
    meta: { request_id: "wallet-test" },
  });
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const externalRequests: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("request", (request) => {
    const host = new URL(request.url()).hostname;
    if (host === "vietqr.io" || host.endsWith(".vietqr.io"))
      externalRequests.push(request.url());
  });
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
  await page.route("**/api/v1/wallet/banks", (route) =>
    route.fulfill({ json: envelope([vcb, mb]) }),
  );
  const accounts = [defaultAccount];
  const saved: unknown[] = [];
  await page.route("**/api/v1/wallet/bank-accounts", (route) => {
    if (route.request().method() === "POST") {
      saved.push(route.request().postDataJSON());
      const account = {
        ...defaultAccount,
        ...mb,
        id: "test-mb",
        accountNumberMasked: "•••• 5678",
        accountName: "NGUYEN VAN TEST",
        isDefault: false,
        verificationStatus: "UNVERIFIED",
      };
      accounts.push(account);
      return route.fulfill({ json: envelope(account) });
    }
    return route.fulfill({ json: envelope(accounts) });
  });
  const withdrawals: unknown[] = [];
  const requests: unknown[] = [];
  await page.route(/\/api\/v1\/wallet\/withdrawals(?:\?|$)/, (route) => {
    if (route.request().method() === "POST") {
      requests.push(route.request().postDataJSON());
      const item = {
        id: "test-withdrawal",
        providerReference: "WD-TEST",
        bankNameSnapshot: mb.bankName,
        accountNumberMasked: "•••• 5678",
        amountMinor: 100_000,
        feeMinor: 5_000,
        netAmountMinor: 95_000,
        status: "PENDING_REVIEW",
        createdAt: "2026-11-28T09:30:00Z",
        approvedAt: null,
        rejectedAt: null,
        succeededAt: null,
        rejectionReason: null,
      };
      withdrawals.push(item);
      return route.fulfill({ json: envelope(item) });
    }
    return route.fulfill({ json: envelope(withdrawals) });
  });
  await page.goto("/wallet");
  await expect(
    page
      .getByRole("region", { name: "Tài khoản ngân hàng" })
      .getByText(defaultAccount.accountName),
  ).toBeVisible();
  await expect(page.getByText("Chưa có yêu cầu rút nào.")).toBeVisible();
  const widths = info.project.name === "desktop-chrome" ? [1440, 768] : [390];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 950 });
    for (const theme of ["light", "dark"]) {
      await page.locator("html").evaluate((html, value) => {
        html.dataset.theme = value;
      }, theme);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      if (evidence) {
        await page.screenshot({
          path: `${evidence}/${baseline ? "before" : "after"}-${width}-${theme}.png`,
          fullPage: true,
        });
      }
    }
  }
  if (baseline) return;
  const interactionWidth = info.project.name === "desktop-chrome" ? 1440 : 390;
  await page.setViewportSize({ width: interactionWidth, height: 950 });

  const open = page.getByRole("button", { name: "Chọn ngân hàng" });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Chọn ngân hàng" });
  const search = dialog.getByRole("searchbox", { name: "Tìm ngân hàng" });
  await expect(search).toBeFocused();
  await search.fill("Quân đội");
  const mbOption = dialog.getByRole("button", { name: /MB Bank/ });
  await expect(mbOption).toBeVisible();
  const mbLogo = mbOption.locator("img");
  await expect
    .poll(() =>
      mbLogo.evaluate((img: HTMLImageElement) => {
        const src = new URL(img.src);
        return img.complete &&
          img.naturalWidth > 0 &&
          src.origin === location.origin
          ? src.pathname
          : null;
      }),
    )
    .toBe("/banks/970422.webp");
  await search.fill("khong ton tai");
  await expect(dialog.getByText("Không tìm thấy ngân hàng.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await search.fill("quan doi");
  await expect(dialog.getByRole("button", { name: /MB Bank/ })).toBeVisible();
  await search.fill("970422");
  if (evidence)
    await page.screenshot({
      path: `${evidence}/picker-${interactionWidth}-dark.png`,
    });
  if (info.project.name === "mobile-chrome") {
    await page.setViewportSize({ width: interactionWidth, height: 480 });
    await expect(search).toBeInViewport();
    await expect(
      dialog.getByRole("button", { name: /MB Bank/ }),
    ).toBeInViewport();
  }
  await search.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await page.setViewportSize({ width: interactionWidth, height: 950 });
  await page.getByRole("button", { name: "Lưu tài khoản" }).click();
  await expect(
    page.getByText("Nhập số tài khoản từ 6 đến 32 chữ số."),
  ).toBeVisible();
  await page.getByLabel("Số tài khoản", { exact: true }).fill("0012345678");
  await page
    .getByLabel("Tên chủ tài khoản", { exact: true })
    .fill("NGUYEN VAN TEST");
  await page.getByRole("button", { name: "Lưu tài khoản" }).click();
  await expect(page.getByText("Đã lưu tài khoản ngân hàng.")).toBeVisible();
  expect(saved).toEqual([
    {
      bankBin: "970422",
      accountNumber: "0012345678",
      accountName: "NGUYEN VAN TEST",
      isDefault: false,
    },
  ]);
  await page.getByRole("radio", { name: /Quân đội/ }).check();
  await page.getByRole("button", { name: /^100\.000/ }).click();
  await page.getByRole("button", { name: "Kiểm tra yêu cầu" }).click();
  const review = page.getByRole("dialog", { name: "Kiểm tra yêu cầu rút" });
  await expect(review.getByText(/^5\.000/)).toBeVisible();
  await expect(review.getByText(/^95\.000/)).toBeVisible();
  await expect(review.getByText("NGUYEN VAN TEST")).toBeVisible();
  if (evidence)
    await page.screenshot({
      path: `${evidence}/review-${interactionWidth}-dark.png`,
    });
  expect(requests).toHaveLength(0);
  await review.getByRole("button", { name: "Gửi yêu cầu rút" }).click();
  await expect(page.getByText(/Mã yêu cầu WD-TEST/)).toBeVisible();
  expect(requests).toEqual([
    expect.objectContaining({ bankAccountId: "test-mb", amountMinor: 100_000 }),
  ]);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(externalRequests).toEqual([]);
});
