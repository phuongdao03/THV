import { expect, test } from "@playwright/test";

const certificateId = "7eaec2d2-c99a-42c9-8f1e-71462ba01ea0";

test.beforeEach(async ({ context, request }) => {
  const reset = await request.post(
    `http://127.0.0.1:${process.env.E2E_MOCK_PORT ?? "4010"}/api/e2e/reset-certificate-versions`,
  );
  expect(reset.ok()).toBe(true);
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
      name: "cns_refresh",
      value: "e2e-refresh",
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
      httpOnly: false,
      sameSite: "Lax",
    },
  ]);
});

test("applicant sees a task-focused certificate history", async ({ page }) => {
  await page.goto(`/certificates/${certificateId}`);

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Video chào mừng thương hiệu Đề cử Tinh Hoa Việt",
    }),
  ).toBeVisible();
  const viewer = page.getByRole("region", { name: "Bằng xác lập PDF" });
  await expect(viewer).toBeVisible();
  const pdfPage = viewer.getByRole("img", {
    name: "Trang 1 của bằng xác lập PDF",
  });
  await expect(pdfPage).toBeVisible();
  await expect
    .poll(() => pdfPage.evaluate((canvas: HTMLCanvasElement) => canvas.width))
    .toBeGreaterThan(0);
  const originalWidth = await pdfPage.evaluate(
    (canvas: HTMLCanvasElement) => canvas.width,
  );
  const originalHeight = await pdfPage.evaluate(
    (canvas: HTMLCanvasElement) => canvas.height,
  );
  expect(originalWidth).toBeGreaterThan(originalHeight);
  await viewer.getByRole("button", { name: "Phóng to PDF" }).click();
  await expect(viewer.getByRole("button", { name: "Vừa khung" })).toHaveText(
    "125%",
  );
  await expect
    .poll(() => pdfPage.evaluate((canvas: HTMLCanvasElement) => canvas.width))
    .toBeGreaterThan(originalWidth);
  await viewer.getByRole("button", { name: "Vừa khung" }).click();
  await expect(
    viewer.getByRole("button", { name: "Mở PDF trong thẻ mới" }),
  ).toBeEnabled();
  const [pdfTab] = await Promise.all([
    page.waitForEvent("popup"),
    viewer.getByRole("button", { name: "Mở PDF trong thẻ mới" }).click(),
  ]);
  await expect(pdfTab).toHaveURL(
    /\/api\/v1\/certificates\/[^/]+\/pdf\?inline=1$/,
  );
  await pdfTab.close();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  ).toBe(true);
  await expect(page.getByText("Lịch sử bằng xác lập")).toBeVisible();
  await expect(page.getByText("Đang có hiệu lực").first()).toBeVisible();
  await expect(page.getByText("Chưa có thay đổi cần cập nhật")).toBeVisible();
  await expect(
    page.getByText(/SUPER_ADMIN|database|schema|endpoint/i),
  ).toHaveCount(0);
  await expect(
    page.getByText("Mã toàn vẹn", { exact: true }),
  ).not.toBeVisible();
  await expect(page.getByAltText("Mã QR kiểm tra bằng xác lập")).toBeVisible();

  await expect(
    page.getByText("Mã toàn vẹn", { exact: true }),
  ).not.toBeVisible();
});

test("applicant finds a later certificate by dossier code and opens its PDF and verification", async ({
  page,
}) => {
  await page.route(/\/api\/v1\/certificates\?/, async (route) => {
    const response = await route.fetch();
    const original = await response.json();
    const currentPage = new URL(route.request().url()).searchParams.get("page");
    const data =
      currentPage === "1"
        ? [
            {
              ...original.data[0],
              id: "first-certificate",
              dossierCode: "THV-2026-FIRST",
            },
          ]
        : original.data;
    await route.fulfill({
      response,
      json: { ...original, data, meta: { ...original.meta, total: 13 } },
    });
  });
  await page.goto("/certificates");
  await page.getByRole("link", { name: "Trang sau" }).click();
  await expect(page).toHaveURL(/\/certificates\?page=2$/);
  const card = page
    .getByRole("article")
    .filter({ hasText: "THV-2026-DEMO0001" });
  await card.getByRole("link", { name: "Xem và tải bằng" }).click();
  await expect(page).toHaveURL(new RegExp(`/certificates/${certificateId}$`));

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải bằng xác lập PDF" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
  await expect(page.getByAltText("Mã QR kiểm tra bằng xác lập")).toBeVisible();
  await page.getByRole("link", { name: "Mở trang tra cứu" }).click();
  await expect(page).toHaveURL(/\/verify\/demo-token$/);
  await expect(
    page.getByText("THV-2026-7EAEC2D2C99A", { exact: true }).first(),
  ).toBeVisible();
  const result = page
    .getByText("Kết quả kiểm tra", { exact: true })
    .locator("xpath=ancestor::section[1]");
  const version = result.locator("dt").filter({ hasText: /^Phiên bản$/ });
  await expect(version.locator("..").locator("dd")).toHaveText("1");
});
