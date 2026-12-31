import { expect, test } from "@playwright/test";
import { expectOfflineShellOnly, updateWorker } from "./pwa-worker";

test.beforeEach(async ({ context, request }) => {
  const mockPort = process.env.E2E_MOCK_PORT ?? "4010";
  await request.post(`http://127.0.0.1:${mockPort}/api/e2e/reset-cms`);
  await context.addCookies([
    {
      name: "cns_access",
      value: "e2e-super-admin-access",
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
});

test("content admin creates, previews and publishes a sanitized post", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto("/admin/content");
  await page.getByRole("button", { name: "Bài viết" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Nội dung công bố" }),
  ).toBeVisible();

  await page.getByLabel("Tiêu đề").fill("Thông báo xác lập");
  await page.getByLabel("Đường dẫn công khai").fill("thong-bao-xac-lap");
  await page
    .getByLabel("Nội dung HTML giới hạn")
    .fill("<p>Nội dung đã duyệt</p>");
  await page.getByRole("button", { name: "Lưu bản nháp" }).click();

  await expect(page.getByText("Thông báo xác lập")).toBeVisible();
  await page.getByRole("button", { name: "Xem trước" }).click();
  await expect(page.getByText("Nội dung đã duyệt")).toBeVisible();
  await page.getByRole("button", { name: "Xuất bản" }).click();
  await expect(page.getByText("PUBLISHED")).toBeVisible();
});

for (const action of ["Ẩn tác phẩm", "Tạm ngưng", "Lưu trữ"]) {
  test(`content admin previews and publishes, then restricts an old guest link (${action})`, async ({
    browser,
    page,
    isMobile,
  }) => {
    const slug = "di-san-so-tinh-hoa-viet";
    if (isMobile) await page.setViewportSize({ width: 393, height: 600 });
    await page.goto("/admin/content");
    await page.getByRole("button", { name: /Di sản số THV/ }).click();
    await expect(page.getByLabel("Tiêu đề công khai")).toHaveValue(
      "Di sản số THV",
    );
    await page.getByRole("button", { name: "Xem trước" }).click();
    await expect(page.getByText(/Tác phẩm số đã hoàn tất/)).toBeVisible();
    const guestLink = page.getByRole("link", {
      name: "Mở trang khách đang thấy",
    });
    await expect(guestLink).toHaveCount(0);
    const baseURL = new URL(page.url()).origin;
    const guest = await browser.newContext({ baseURL });
    try {
      expect(
        (await guest.request.get(`/api/v1/public/works/${slug}`)).status(),
      ).toBe(404);
      await page.getByRole("button", { name: "Đóng xem trước" }).click();
      await page.getByRole("button", { name: "Xuất bản" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Xuất bản" })
        .click();
      await expect(
        page.getByRole("button", { name: "Ẩn tác phẩm" }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Xem trước" }).click();
      await expect(guestLink).toHaveAttribute("href", `/works/${slug}`);
      await page.getByRole("button", { name: "Đóng xem trước" }).click();
      const guestPage = await guest.newPage();
      await guestPage.goto(`/works/${slug}`);
      await expect(
        guestPage.getByRole("heading", { name: "Di sản số THV" }),
      ).toBeVisible();
      await expect(
        guestPage.getByText(/Tác phẩm số đã hoàn tất/),
      ).toBeVisible();
      await expect(
        guestPage.getByText(/Một bản giới thiệu công khai/),
      ).toBeVisible();
      await page.getByRole("button", { name: action, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByText(/khách sẽ không mở được/i)).toBeVisible();
      if (action !== "Ẩn tác phẩm") {
        await dialog.getByLabel("Lý do").fill("Rà soát nội dung công bố.");
      }
      await dialog
        .getByRole("button", {
          name: action === "Ẩn tác phẩm" ? action : "Xác nhận",
          exact: true,
        })
        .click();
      await expect(dialog).toBeHidden();
      await page.getByRole("button", { name: "Xem trước" }).click();
      await expect(guestLink).toHaveCount(0);
      expect(
        (await guest.request.get(`/api/v1/public/works/${slug}`)).status(),
      ).toBe(404);
      await guestPage.reload();
      const missingWork = guestPage.getByRole("heading", {
        name: "Không tìm thấy đề cử",
      });
      await expect(missingWork).toBeVisible();
      await expect(
        guestPage
          .getByRole("status")
          .filter({ has: missingWork })
          .getByRole("link", { name: "Tra cứu bằng xác lập", exact: true }),
      ).toHaveAttribute("href", "/verify");
      await expect(
        guestPage.getByText(/Một bản giới thiệu công khai/),
      ).toHaveCount(0);
    } finally {
      await guest.close();
    }
  });
}

test("mobile work preview uses its own width instead of desktop breakpoints", async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: isMobile ? 390 : 1440, height: 1000 });
  await page.goto("/admin/content");
  await page.getByRole("button", { name: /Di sản số THV/ }).click();
  await page
    .getByLabel("Tiêu đề công khai")
    .fill("Video chào mừng thương hiệu ĐỀ CỬ TINH HOA VIỆT");
  await page.getByRole("button", { name: "Xem trước", exact: true }).click();
  await page.getByRole("button", { name: "Xem bản mobile" }).click();
  const title = page.getByRole("heading", {
    level: 1,
    name: "Video chào mừng thương hiệu ĐỀ CỬ TINH HOA VIỆT",
    exact: true,
  });
  await expect(title).toBeVisible();
  await expect
    .poll(() =>
      title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    )
    .toBeLessThanOrEqual(36);
  await expect
    .poll(() => title.evaluate((el) => el.getBoundingClientRect().width))
    .toBeGreaterThan(270);
  await expect
    .poll(() =>
      title.evaluate(
        (el) =>
          getComputedStyle(
            el.parentElement!.parentElement!,
          ).gridTemplateColumns.split(" ").length,
      ),
    )
    .toBe(1);
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      )
      .toBeLessThanOrEqual(1);
    await expect(title).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await title.scrollIntoViewIfNeeded();
  await page.screenshot({
    path: test.info().outputPath("mobile-work-preview.png"),
  });
});

test("public work stays readable without horizontal scrolling on phones", async ({
  page,
}) => {
  for (const width of [320, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/works/video-chao-mung-tinh-hoa-viet");
    const title = page.getByRole("heading", {
      level: 1,
      name: "Video chào mừng thương hiệu Đề cử Tinh Hoa Việt",
      exact: true,
    });
    await expect(title).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      )
      .toBeLessThanOrEqual(1);
    if (width < 640) {
      await expect(title).toHaveCSS("font-size", "24px");
      await expect
        .poll(() =>
          title.evaluate(
            (el) =>
              getComputedStyle(
                el.parentElement!.parentElement!,
              ).gridTemplateColumns.split(" ").length,
          ),
        )
        .toBe(1);
    }
  }
});

test("worker update preserves a saved CMS draft through offline reload", async ({
  page,
  context,
}) => {
  const title = "Bản nháp ngoại tuyến";
  const body = "Nội dung chỉ xem sau khi kết nối lại";
  await page.goto("/admin/content");
  const posts = page.getByRole("button", { name: "Bài viết", exact: true });
  await posts.click();
  await page.getByLabel("Tiêu đề", { exact: true }).fill(title);
  await page.getByLabel("Đường dẫn công khai").fill("ban-nhap-ngoai-tuyen");
  await page.getByLabel("Nội dung HTML giới hạn").fill(`<p>${body}</p>`);
  await page.getByRole("button", { name: "Lưu bản nháp" }).click();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  const other = await context.newPage();
  await other.goto("/works");
  await updateWorker(other, page);
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await expectOfflineShellOnly(page);
  try {
    await context.setOffline(true);
    const response = await page.reload();
    expect(response?.fromServiceWorker()).toBe(true);
    await expect(
      page.getByRole("heading", { name: "Bạn đang ngoại tuyến" }),
    ).toBeVisible();
    await expect(page.locator("body")).not.toContainText(title);
    await expect(page.locator("body")).not.toContainText(body);
  } finally {
    await context.setOffline(false);
  }
  const restored = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/v1/admin/cms/posts" &&
      response.request().method() === "GET",
  );
  await page.reload();
  await posts.click();
  expect((await restored).ok()).toBe(true);
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await expect(page.getByText("DRAFT", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Xem trước" }).click();
  await expect(page.getByText(body, { exact: true })).toBeVisible();
  await expectOfflineShellOnly(page);
});
