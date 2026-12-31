import { expect, test, type Page } from "@playwright/test";
import { expectAuthNavigation } from "./auth-navigation";

const password = "correct horse battery staple";

async function signOutAndVerify(page: Page, project: string) {
  if (project === "mobile-chrome") {
    await page.getByRole("button", { name: "Mở điều hướng workspace" }).click();
  }
  await expectAuthNavigation(
    page.getByRole("button", { name: "Đăng xuất" }),
    "logout",
  );
  const cookies = await page.context().cookies();
  expect(cookies.filter(({ name }) => name.startsWith("cns_"))).toHaveLength(0);
  const me = await page.request.get("/api/v1/auth/me");
  expect(me.status()).toBe(401);
}

test("workspace reads require a session and accept the applicant fixture", async ({
  request,
}) => {
  const base = `http://127.0.0.1:${process.env.E2E_MOCK_PORT ?? 4010}/api/v1`;
  for (const path of ["dossiers/summary", "vouchers/mine"]) {
    const url = `${base}/${path}`;
    expect((await request.get(url)).status()).toBe(401);
    const response = await request.get(url, {
      headers: { cookie: "cns_access=e2e-access; cns_e2e_persona=applicant" },
    });
    expect(response.status()).toBe(200);
    const { data } = await response.json();
    if (path === "vouchers/mine") {
      expect(Array.isArray(data)).toBe(true);
    } else {
      expect(data.total).toBeGreaterThanOrEqual(0);
      expect(data.actionNeeded + data.inProgress + data.completed).toBe(
        data.total,
      );
    }
  }
});

test("username login issues a private session without disclosing email lookup", async ({
  page,
  context,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/login");
  await page.getByRole("textbox", { name: /^Email/ }).fill("owner_thv");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await expectAuthNavigation(
    page.getByRole("button", { name: "Đăng nhập" }),
    "username-login",
  );
  expect(
    (await context.cookies()).find(({ name }) => name === "cns_access")
      ?.httpOnly,
  ).toBe(true);
  expect(
    await page.evaluate(() => localStorage.getItem("access_token")),
  ).toBeNull();
  await page.goto("/notifications");
  await expect(
    page.getByRole("heading", { level: 1, name: "Thông báo của bạn" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: "Thông báo của bạn" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await signOutAndVerify(page, testInfo.project.name);
  expect(errors).toEqual([]);
});

test("applicant signs in with Firebase email and securely signs out", async ({
  page,
  context,
}, testInfo) => {
  await page.goto("/login?accountType=INDIVIDUAL_APPLICANT");
  await page
    .getByRole("textbox", { name: /^Email/ })
    .fill("applicant@tinhhoaviet.org.vn");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await expectAuthNavigation(
    page.getByRole("button", { name: "Đăng nhập" }),
    "firebase/exchange",
    30_000,
  );
  const cookies = await context.cookies();
  expect(cookies.find(({ name }) => name === "cns_access")?.httpOnly).toBe(
    true,
  );
  expect(cookies.find(({ name }) => name === "cns_refresh")?.httpOnly).toBe(
    true,
  );
  expect(cookies.find(({ name }) => name === "cns_csrf")?.httpOnly).toBe(false);
  expect(
    await page.evaluate(() => localStorage.getItem("access_token")),
  ).toBeNull();

  const visibleText = await page.locator("body").innerText();
  expect(visibleText).not.toMatch(
    /\b(?:APPLICANT|REVIEWER|COUNCIL_MEMBER|SUPER_ADMIN)\b/,
  );
  await signOutAndVerify(page, testInfo.project.name);
});

test("applicant signs in with Google through Firebase exchange", async ({
  page,
}) => {
  await page.goto("/login?accountType=INDIVIDUAL_APPLICANT");
  await expectAuthNavigation(
    page.getByRole("button", { name: "Tiếp tục với Google" }),
    "firebase/exchange",
  );
});

test("a new applicant registers with Google on mobile", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome");
  await page.goto("/register");
  await expectAuthNavigation(
    page.getByRole("button", { name: "Tiếp tục với Google" }),
    "firebase/exchange",
  );
});

test("a public account can choose an applicant profile without a false expired-session error", async ({
  page,
}) => {
  await page.goto("/login");
  await page
    .getByRole("textbox", { name: /^Email/ })
    .fill("applicant@tinhhoaviet.org.vn");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await expectAuthNavigation(
    page.getByRole("button", { name: "Đăng nhập" }),
    "firebase/exchange",
    30_000,
  );
  await page.getByRole("button", { name: "Bắt đầu hồ sơ đề cử" }).click();
  await page.getByRole("radio", { name: "Cá nhân", exact: true }).check();
  await page.getByRole("button", { name: "Tiếp tục" }).click();

  await expect(page).toHaveURL(/\/dossiers\/new$/);
  await expect(page.locator("body")).not.toContainText(
    "Phiên đăng nhập đã hết hạn",
  );
});

test("email signup sends branded verification without exposing internal access", async ({
  page,
}) => {
  await page.route("**/api/v1/community/username-availability?*", (route) =>
    route.fulfill({ json: { success: true, data: { available: true } } }),
  );
  await page.goto("/register");
  for (const width of [320, 375, 390, 400, 768]) {
    await page.setViewportSize({ width, height: 820 });
    await expect(page.getByLabel("Username")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.getByLabel("Tên hiển thị").fill("Minh Anh");
  await page.getByLabel("Username").fill("MinhAnh_03");
  await expect(page.getByText("Username có thể sử dụng.")).toBeVisible();
  await page
    .getByRole("textbox", { name: /^Email/ })
    .fill("new-applicant@tinhhoaviet.org.vn");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByLabel("Xác nhận mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng ký" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Kiểm tra email để hoàn tất đăng ký",
  );
  const visibleText = await page.locator("body").innerText();
  expect(visibleText).not.toMatch(
    /\b(?:REVIEWER|COUNCIL_MEMBER|SUPER_ADMIN|database|schema)\b/i,
  );
});

test("password recovery uses Firebase one-time action code", async ({
  page,
}) => {
  await page.goto("/forgot-password");
  await page
    .getByRole("textbox", { name: /^Email/ })
    .fill("applicant@tinhhoaviet.org.vn");
  await page.getByRole("button", { name: "Gửi hướng dẫn" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Yêu cầu đặt lại mật khẩu đã được tiếp nhận",
  );
  await expect(page.getByRole("status")).toContainText("Spam/Thư rác");

  await page.goto("/reset-password?oobCode=e2e-valid-reset-code-123456789012");
  await page.getByLabel("Mật khẩu mới", { exact: true }).fill(password);
  await page.getByLabel("Xác nhận mật khẩu mới").fill(password);
  await page.getByRole("button", { name: "Cập nhật mật khẩu" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Mật khẩu đã được cập nhật",
  );
});

test("dashboard rotates a refresh-only session before rendering", async ({
  page,
  context,
}) => {
  await context.addCookies([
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
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect
    .poll(
      async () =>
        (await context.cookies()).find(({ name }) => name === "cns_access")
          ?.httpOnly,
    )
    .toBe(true);
});
