import { test, expect } from "@playwright/test";

test("editorial pilot keeps project colors and independent discovery", async ({
  page,
}) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    const palette = await page.locator(".registry-hero").evaluate((el) => {
      const style = getComputedStyle(el);
      return ["--theme-bg", "--theme-accent", "--theme-gold"].map((k) =>
        style.getPropertyValue(k).trim(),
      );
    });
    await page.goto("/ui-preview?pilot=home");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      colorScheme,
    );
    const title = page.locator("main h1");
    await expect(title).toHaveText("Tinh Hoa Việt");
    await expect(page.locator('main a[href*="pilot=detail"]')).toHaveCount(3);
    expect(
      await title.evaluate((el) => {
        const style = getComputedStyle(el);
        return ["--canvas", "--brand", "--secondary"].map((k) =>
          style.getPropertyValue(k).trim(),
        );
      }),
    ).toEqual(palette);
    await expect(
      page.getByRole("link", { name: "Gửi hồ sơ đề cử" }),
    ).toHaveAttribute("href", "/dossiers/new");
  }
  const search = page.getByRole("searchbox");
  await search.fill("gom");
  await search.press("Enter");
  await expect(
    page.getByRole("link", { name: /Tra cứu trong danh sách/ }),
  ).toHaveAttribute("href", "/works?query=gom");
  await page.getByRole("link", { name: /Gốm Bát Tràng/ }).click();
  await page.getByRole("button", { name: "Phóng to ảnh" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});
test("sample wallet keeps the actual wallet behind the project login", async ({
  page,
}) => {
  await page.goto("/ui-preview?pilot=wallet&role=SUPER_ADMIN");
  await expect(page.getByText(/Ví · Số liệu minh họa/)).toBeVisible();
  const link = page.getByRole("link", { name: "Mở trang hiện hành" });
  await expect(link).toHaveAttribute("href", "/wallet");
  await link.click();
  await expect(page).toHaveURL(/\/login/);
});

test("work certificate stays tied to the example and dossier navigation is consistent", async ({
  page,
}) => {
  await page.goto("/ui-preview?pilot=detail&id=det");
  const open = page.getByRole("button", { name: "Xem bằng xác lập" });
  await open.click();
  const certificate = page.getByRole("dialog", {
    name: "Bằng xác lập minh họa",
  });
  await expect(
    certificate.getByText("Sắc chỉ bên khung cửi", { exact: true }),
  ).toBeVisible();
  await expect(certificate.getByText("MẪU-DET", { exact: true })).toBeVisible();
  await expect(
    certificate.getByRole("link", { name: "Tra cứu bằng xác lập" }),
  ).toHaveAttribute("href", "/verify");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Hồ sơ", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Hồ sơ của tôi" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Mở hồ sơ" }).click();
  await page.getByRole("link", { name: "← Hồ sơ của tôi" }).click();
  await expect(page).toHaveURL(/pilot=workspace/);
  await page.goto("/ui-preview?pilot=detail&id=cong");
  await expect(
    page.getByText("Chưa có bằng xác lập được công bố."),
  ).toBeVisible();
  await expect(open).toHaveCount(0);
});

test("Vietnamese reading text, labels and balances use legible UI typography", async ({
  page,
}) => {
  await page.goto("/ui-preview?pilot=detail&id=gom");
  const copy = page.locator("main article p").first();
  const metrics = await copy.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      family: style.fontFamily,
      size: parseFloat(style.fontSize),
      leading: parseFloat(style.lineHeight) / parseFloat(style.fontSize),
    };
  });
  expect(metrics.family).not.toContain("Newsreader");
  expect(metrics.size).toBeGreaterThanOrEqual(17);
  expect(metrics.leading).toBeGreaterThanOrEqual(1.6);
  expect(
    await page
      .locator("header nav a")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(12);
  await page.goto("/ui-preview?pilot=wallet");
  const amount = page.locator("main h2").first();
  await expect(amount).toHaveCSS("font-variant-numeric", "tabular-nums");
  await expect(amount).toHaveCSS("font-family", metrics.family);
});
