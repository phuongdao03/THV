import { expect, test } from "@playwright/test";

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
      const slug = "di-san-so-tinh-hoa-viet";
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
      await page.getByRole("button", { name: "Đóng xem trước" }).click();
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
