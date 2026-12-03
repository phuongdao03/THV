import { expect, test } from "@playwright/test";

test("a new Google account must finish setup before entering the workspace", async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  let usernameAvailabilityCalls = 0;
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route(
    "**/api/v1/community/username-availability?*",
    async (route) => {
      usernameAvailabilityCalls += 1;
      await route.fulfill({
        json: { success: true, data: { available: true } },
      });
    },
  );

  // Compile the form route before timing the OAuth navigation.
  await request.get("/complete-profile", { maxRedirects: 0 });
  await page.goto("/login?e2e_onboarding=1&next=%2Fworkspace");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Tiếp tục với Google" }).click();
  await expect(page).toHaveURL(/\/complete-profile\?next=%2Fworkspace/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Hoàn thiện tài khoản" }),
  ).toBeVisible();
  await expect(page.getByText("new.member@gmail.com")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveCount(0);

  await page.goto("/workspace");
  await expect(page).toHaveURL(/\/complete-profile\?next=%2Fworkspace/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Hoàn thiện tài khoản" }),
  ).toBeVisible();
  await page.waitForLoadState("networkidle");

  const passwordField = page.getByLabel("Tạo mật khẩu");
  await page.getByRole("button", { name: "Hiện mật khẩu" }).first().click();
  await expect(passwordField).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Ẩn mật khẩu" }).first().click();
  await expect(passwordField).toHaveAttribute("type", "password");

  await page.getByLabel("Username").fill("thanh_vien_moi");
  await expect(page.getByLabel("Username")).toHaveValue("thanh_vien_moi");
  await expect.poll(() => usernameAvailabilityCalls, { timeout: 3000 }).toBe(1);
  await expect(page.getByText("Username có thể sử dụng.")).toBeVisible();
  await page.getByLabel("Tạo mật khẩu").fill("Strong app password 2026");
  await page.getByLabel("Nhập lại mật khẩu").fill("Strong app password 2026");
  await page.getByRole("button", { name: "Hoàn tất và tiếp tục" }).click();

  await expect(page).toHaveURL(/\/workspace$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Chào mừng bạn đến Tinh Hoa Việt",
    }),
  ).toBeVisible();
  expect(pageErrors).toEqual([]);
});
