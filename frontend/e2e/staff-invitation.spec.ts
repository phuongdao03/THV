import { expect, test } from "@playwright/test";

test.beforeEach(async ({ request }) => {
  const mockPort = process.env.E2E_MOCK_PORT ?? "4010";
  await request.post(
    `http://127.0.0.1:${mockPort}/api/e2e/reset-staff-invitations`,
  );
});

test("invited staff verifies email and activates the account once", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const device = testInfo.project.name === "mobile-chrome" ? "m" : "d";
  const tokenPrefix = `${device}${testInfo.repeatEachIndex}`;
  const token = `${tokenPrefix}${"a".repeat(48 - tokenPrefix.length)}`;

  await page.goto(`/staff-invitation?token=${token}`);
  await expect(page.getByRole("button", { name: "Theo thiết bị" })).toBeEnabled(
    {
      timeout: 45_000,
    },
  );
  await page
    .getByRole("button", { name: "Xác minh email và kích hoạt tài khoản" })
    .click();

  await expect(page).toHaveURL(
    /\/login\?invitation=accepted&next=%2Faccount$/,
    {
      timeout: 45_000,
    },
  );
});

test("reviewer signs in to the workspace after Firebase authentication", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/login");
  await page
    .getByRole("textbox", { name: /^Email/ })
    .fill("reviewer@tinhhoaviet.org.vn");
  await page
    .getByLabel("Mật khẩu", { exact: true })
    .fill("correct horse battery staple");
  await page.getByRole("button", { name: "Đăng nhập" }).click();

  await expect(page).toHaveURL(/\/workspace$/, { timeout: 45_000 });
});

for (const [route, help] of [
  ["staff-invitation", "người quản trị"],
  ["employee-invitation", "bộ phận nhân sự"],
] as const) {
  test(`invalid ${route} gives the correct contact without forwarding its token`, async ({
    page,
  }) => {
    await page.goto("/" + route + "?token=short");
    await expect(
      page.getByRole("alert").filter({ hasText: "Liên kết lời mời" }),
    ).toContainText(help);
    await expect(
      page.getByRole("button", { name: /Xác minh email/ }),
    ).toBeDisabled();
    await page.getByRole("link", { name: "Quay lại đăng nhập" }).click();
    await expect(page).toHaveURL("/login");
  });
}
test("invalid reset link offers a clean password recovery destination", async ({
  page,
}) => {
  await page.goto("/reset-password?oobCode=short");
  await page.getByRole("link", { name: "Yêu cầu liên kết mới" }).click();
  await expect(page).toHaveURL("/forgot-password");
  await expect(page.getByRole("textbox", { name: "Email" })).toHaveValue("");
});
