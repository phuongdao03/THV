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

test("leaving a certificate cancels its pending PDF without restarting it on the list", async ({
  page,
}) => {
  await page.addInitScript((id) => {
    const original = window.fetch;
    window.fetch = (input, init) => {
      const url = new URL(
        input instanceof Request ? input.url : String(input),
        location.href,
      );
      if (url.pathname !== "/api/v1/certificates/" + id + "/pdf")
        return original(input, init);
      performance.mark("pdf-request");
      const signal = input instanceof Request ? input.signal : init?.signal;
      return new Promise<Response>((_, reject) => {
        signal?.addEventListener(
          "abort",
          () => {
            performance.mark("pdf-abort");
            reject(new DOMException("Aborted", "AbortError"));
          },
          { once: true },
        );
      });
    };
  }, certificateId);
  const count = (mark: string) =>
    page.evaluate((key) => performance.getEntriesByName(key).length, mark);
  await page.goto("/certificates/" + certificateId);
  await expect.poll(() => count("pdf-request")).toBe(1);
  await page.getByRole("link", { name: "Quay lại danh sách" }).click();
  await expect(page).toHaveURL(/\/certificates$/);
  await expect.poll(() => count("pdf-abort"), { timeout: 4000 }).toBe(1);
  expect(await count("pdf-request")).toBe(1);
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

test("certificate correction preserves separate lookup links and pending status", async ({
  page,
}) => {
  await page.route(
    `**/api/v1/certificates/${certificateId}/versions`,
    async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      const [original] = body.data;
      const data = ["SUPERSEDED", "ACTIVE", "PENDING_APPROVAL"].map(
        (status, index) => ({
          ...original,
          id: "version-" + (index + 1),
          versionNo: index + 1,
          status,
          predecessorVersionId: index ? "version-" + index : null,
          changeReason: index ? "Điều chỉnh thông tin tác phẩm" : null,
          qrPayload:
            index === 0
              ? "/verify/previous-revision"
              : index === 1
                ? "/verify/demo-token"
                : null,
          pdfReady: index !== 2,
        }),
      );
      await route.fulfill({ response, json: { ...body, data } });
    },
  );
  await page.goto("/certificates/" + certificateId);
  for (const [number, label] of [
    [1, "Đã được cập nhật"],
    [2, "Đang có hiệu lực"],
    [3, "Đang chờ xem xét"],
  ] as const) {
    const row = page.getByRole("listitem").filter({
      has: page.getByRole("heading", {
        name: "Phiên bản " + number,
        exact: true,
      }),
    });
    await expect(row.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(
    page.getByRole("link", { name: "Trang tra cứu phiên bản 1" }),
  ).toHaveAttribute("href", "/verify/previous-revision");
  await expect(
    page.getByRole("link", { name: "Trang tra cứu phiên bản 2" }),
  ).toHaveAttribute("href", "/verify/demo-token");
  await expect(
    page.getByRole("link", { name: "Trang tra cứu phiên bản 3" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Tải PDF phiên bản 3" }),
  ).toHaveCount(0);
});

test("certificate history closes when version access is denied", async ({
  page,
}) => {
  await page.route(
    `**/api/v1/certificates/${certificateId}/versions`,
    (route) =>
      route.fulfill({
        status: 403,
        json: {
          success: false,
          error: { code: "FORBIDDEN", message: "private fixture" },
        },
      }),
  );
  await page.goto("/certificates/" + certificateId);
  await expect(page.getByText("Không thể tải bằng xác lập")).toBeVisible();
  await expect(page.getByText("private fixture")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Lịch sử bằng xác lập" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: "Bằng xác lập PDF" }),
  ).toHaveCount(0);
});

test("revoked certificate and revision no longer display active status", async ({
  page,
}) => {
  const path = `/api/v1/certificates/${certificateId}`;
  for (const suffix of ["", "/versions"]) {
    await page.route("**" + path + suffix, async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      const record = suffix ? body.data[0] : body.data.certificate;
      record.status = "REVOKED";
      await route.fulfill({ response, json: body });
    });
  }
  await page.goto("/certificates/" + certificateId);
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: "Phiên bản 1" })
      .getByText("Đã thu hồi", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Đang có hiệu lực", { exact: true })).toHaveCount(
    0,
  );
});
