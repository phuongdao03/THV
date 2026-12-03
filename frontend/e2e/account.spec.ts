import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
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

test("account page presents profile and permission-aware organization UI", async ({
  page,
}) => {
  await page.goto("/account");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await expect(
    page.getByRole("heading", { level: 1, name: "Tài khoản của bạn" }),
  ).toBeVisible();
  await expect(page.getByLabel("Họ và tên")).toHaveValue("Nguyễn Minh Anh");
  await page
    .locator("summary")
    .filter({ hasText: "Thay ảnh đại diện" })
    .click();
  await page.getByLabel("Chọn ảnh đại diện").setInputFiles({
    name: "avatar.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nXsAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await page.getByRole("button", { name: "Tải lên 1 tệp" }).click();
  await expect(page.getByText("Ảnh đại diện đã được liên kết")).toBeVisible();
  await expect(
    page.getByText("Tệp đã tải lên và được kiểm tra an toàn."),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Tổ chức" }).click();
  await expect(page.getByLabel("Tên hiển thị")).toHaveValue("THV Lab");
  await expect(
    page.getByRole("button", { name: "Mời thành viên" }),
  ).toBeVisible();
  await expect(page.getByText("member@tinhhoaviet.org.vn")).toBeVisible();
});

test("account settings link to the saved public profile", async ({ page }) => {
  await page.route("**/api/v1/community/members/me", (route) =>
    route.fulfill({
      json: {
        success: true,
        data: { username: "lan_anh" },
        meta: { requestId: "account-public-profile" },
      },
    }),
  );
  await page.goto("/account");
  const publicProfile = page.getByRole("link", { name: "Xem hồ sơ công khai" });
  await expect(publicProfile).toBeVisible();
  await expect(publicProfile).toHaveAttribute("href", "/u/lan_anh");
});
