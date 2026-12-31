import { expect, test } from "@playwright/test";

const mockApiUrl = `http://127.0.0.1:${process.env.E2E_MOCK_PORT ?? "4010"}`;

test("preparation survives reload, offline edits, and a conflicting tab", async ({
  page,
  context,
  browser,
  request,
}, info) => {
  await request.post(`${mockApiUrl}/api/e2e/reset-preparation`);
  await context.addCookies(
    ["cns_access", "cns_refresh", "cns_csrf"].map((name) => ({
      name,
      value:
        name === "cns_csrf"
          ? "e2e-csrf"
          : name === "cns_access"
            ? "e2e-access"
            : "e2e-refresh",
      domain: "127.0.0.1",
      path: "/",
      sameSite: "Lax" as const,
    })),
  );
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let creates = 0;
  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      new URL(request.url()).pathname === "/api/v1/dossiers"
    )
      creates++;
  });
  await page.goto("/dossiers/new");
  await page.locator(".dossier-type-option").first().click();
  await page.getByRole("button", { name: "Tiếp tục nhập thông tin" }).click();
  await page
    .getByLabel("Tên tài sản hoặc tác phẩm")
    .fill("Di sản đang chuẩn bị");
  await page.getByLabel("Mô tả ngắn").fill("Nội dung chưa hoàn tất");
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Đã lưu phần chuẩn bị trên tài khoản." }),
  ).toBeVisible();
  const savedTime = page.getByRole("status").locator("time");
  await expect(savedTime).toHaveAttribute("datetime", /T/);
  const savedAt = await savedTime.getAttribute("datetime");
  await page.goto("/dossiers");
  await page.goto("/dossiers/new");
  const step = page
    .getByRole("navigation", { name: "Các bước chuẩn bị hồ sơ nháp" })
    .locator('[aria-current="step"]');
  await expect(step).toContainText("Thông tin hồ sơ");
  await expect(savedTime).toHaveAttribute("datetime", savedAt!);
  await page.reload();
  await expect(step).toContainText("Thông tin hồ sơ");
  await expect(savedTime).toHaveAttribute("datetime", savedAt!);
  await expect(page.getByLabel("Tên tài sản hoặc tác phẩm")).toHaveValue(
    "Di sản đang chuẩn bị",
  );
  await expect(page.getByLabel("Mô tả ngắn")).toHaveValue(
    "Nội dung chưa hoàn tất",
  );

  await context.setOffline(true);
  try {
    await page.getByLabel("Mô tả ngắn").fill("Nội dung nhập khi mất mạng");
    await expect(savedTime).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Thử lưu lại" }),
    ).toBeVisible();
  } finally {
    await context.setOffline(false);
  }
  await page.reload();
  await expect(page.getByLabel("Mô tả ngắn")).toHaveValue(
    "Nội dung nhập khi mất mạng",
  );
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Đã lưu phần chuẩn bị trên tài khoản." }),
  ).toBeVisible();

  const other = await browser.newContext({
    baseURL: new URL(page.url()).origin,
  });
  try {
    await other.addCookies(await context.cookies());
    const device = await other.newPage();
    await device.goto("/dossiers/new");
    await expect(device.getByLabel("Tên tài sản hoặc tác phẩm")).toHaveValue(
      "Di sản đang chuẩn bị",
    );
    await expect(device.getByLabel("Mô tả ngắn")).toHaveValue(
      "Nội dung nhập khi mất mạng",
    );
  } finally {
    await other.close();
  }
  const tab = await context.newPage();
  try {
    await tab.goto("/dossiers/new");
    await tab
      .getByLabel("Tên tài sản hoặc tác phẩm")
      .fill("Bản từ thiết bị thứ hai");
    await expect(
      tab
        .getByRole("status")
        .filter({ hasText: "Đã lưu phần chuẩn bị trên tài khoản." }),
    ).toBeVisible();
    await page
      .getByLabel("Tên tài sản hoặc tác phẩm")
      .fill("Bản đang nhập trên máy này");
    await expect(
      page.getByRole("heading", {
        name: "Có thay đổi từ thiết bị hoặc tab khác",
      }),
    ).toBeVisible();
    await expect(page.getByLabel("Tên tài sản hoặc tác phẩm")).toHaveValue(
      "Bản đang nhập trên máy này",
    );
    await page.screenshot({
      path: info.outputPath("preparation-conflict.png"),
      fullPage: true,
      scale: "css",
    });
    await page.getByRole("button", { name: "Dùng bản trên tài khoản" }).click();
    await expect(page.getByLabel("Tên tài sản hoặc tác phẩm")).toHaveValue(
      "Bản từ thiết bị thứ hai",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(creates).toBe(0);
    expect(errors).toEqual([]);
  } finally {
    await tab.close();
  }
});
