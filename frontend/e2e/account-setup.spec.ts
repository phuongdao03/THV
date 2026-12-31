import { expect, test, type Page } from "@playwright/test";

test.describe("Firebase onboarding", { tag: "@firebase-shim" }, () => {
  test.beforeAll(async ({ request }, testInfo) => {
    // Keep cold Next dev compilation outside the browser interaction budget.
    testInfo.setTimeout(120_000);
    for (const path of ["/login", "/complete-profile", "/workspace"]) {
      const response = await request.get(path, {
        maxRedirects: 0,
        timeout: 90_000,
      });
      expect(response.status(), path).toBeLessThan(400);
    }
  });

  test("a new Google account must finish setup before entering the workspace", async ({
    page,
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

    await saveProfile(page, () => usernameAvailabilityCalls);
    expect(pageErrors).toEqual([]);
  });
});

test("login and registration preserve the return destination", async ({
  page,
}) => {
  const query = new URLSearchParams({
    next: "/community/mine?status=DRAFT&page=2",
  }).toString();
  await page.goto("/login?" + query);
  await page.getByRole("link", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page).toHaveURL("/register?" + query);
  await page.getByRole("link", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL("/login?" + query);
});

test("the verification token stays out of the login link", async ({ page }) => {
  await page.route("**/auth/verify-email", (route) =>
    route.fulfill({ json: { success: true, data: { status: "ok" } } }),
  );
  await page.goto("/verify-email?token=" + "fixture".repeat(6));
  await page
    .getByRole("button", { name: "Xác minh email", exact: true })
    .click();
  await expect(
    page.getByText("Email đã được xác minh thành công."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Đến trang đăng nhập" }),
  ).toHaveAttribute("href", "/login");
});

test("email verification preserves only a single local return destination", async ({
  page,
}) => {
  const destination = "/community/mine?status=DRAFT&page=2";
  const query = new URLSearchParams({ next: destination });
  await page.route("**/auth/verify-email", (route) =>
    route.fulfill({ json: { success: true, data: { status: "ok" } } }),
  );
  await page.goto("/verify-email?token=" + "fixture".repeat(6) + "&" + query);
  await page
    .getByRole("button", { name: "Xác minh email", exact: true })
    .click();
  await expect(
    page.getByText("Email đã được xác minh thành công."),
  ).toBeVisible();
  const link = page.getByRole("link", { name: "Đến trang đăng nhập" });
  await expect(link).toHaveAttribute("href", "/login?" + query);
  await link.click();
  await expect(page).toHaveURL("/login?" + query);
  await page.getByRole("link", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page).toHaveURL("/register?" + query);
});

test("email verification ignores ambiguous or invalid return destinations", async ({
  page,
}) => {
  for (const query of [
    "next=/works&next=/community",
    "next=https%3A%2F%2Fexample.invalid",
    "next=%2F%2Fexample.invalid",
    "next=%2Fworks%23fragment",
  ]) {
    await page.goto("/verify-email?" + query);
    await expect(
      page.getByRole("link", { name: "Đến trang đăng nhập" }),
    ).toHaveAttribute("href", "/login");
  }
});

async function saveProfile(
  page: Page,
  availabilityCalls: () => number,
  failure?: 409 | 503,
  destination = "/workspace",
) {
  const passwordField = page.getByLabel("Tạo mật khẩu");
  await page.getByRole("button", { name: "Hiện mật khẩu" }).first().click();
  await expect(passwordField).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Ẩn mật khẩu" }).first().click();
  await expect(passwordField).toHaveAttribute("type", "password");

  await page.getByLabel("Username").fill("thanh_vien_moi");
  await expect(page.getByLabel("Username")).toHaveValue("thanh_vien_moi");
  await expect.poll(availabilityCalls, { timeout: 3000 }).toBe(1);
  await expect(page.getByText("Username có thể sử dụng.")).toBeVisible();
  await page.getByLabel("Tạo mật khẩu").fill("Strong app password 2026");
  await page.getByLabel("Nhập lại mật khẩu").fill("Strong app password 2026");
  const submit = page.getByRole("button", { name: "Hoàn tất và tiếp tục" });
  if (failure) await submit.click();
  if (failure === 409) {
    await expect(
      page.getByText(/Username này vừa được người khác chọn/),
    ).toBeVisible();
    await expect(page).toHaveURL(
      "/complete-profile?next=" + encodeURIComponent(destination),
    );
    await expect(page.getByText(/Đã lưu hồ sơ/)).toHaveCount(0);
    await page.getByLabel("Username").fill("thanh_vien_khac");
    await expect.poll(availabilityCalls).toBe(2);
    await expect(page.getByText("Username có thể sử dụng.")).toBeVisible();
  } else if (failure === 503) {
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "Chưa thể lưu thông tin lúc này" }),
    ).toBeVisible();
    await expect(page).toHaveURL(
      "/complete-profile?next=" + encodeURIComponent(destination),
    );
    await expect(page.getByText(/Đã lưu hồ sơ/)).toHaveCount(0);
    await expect(page.getByLabel("Username")).toHaveValue("thanh_vien_moi");
    await expect(submit).toBeEnabled();
  }

  // Hold the successful attempt until the pending state has been observed.
  const release = Promise.withResolvers<void>();
  await page.route(
    "**/api/v1/auth/onboarding",
    async (route) => {
      await release.promise;
      await route.continue();
    },
    { times: 1 },
  );
  try {
    const saving = page.waitForRequest("**/api/v1/auth/onboarding");
    await submit.click();
    await saving;
    await expect(
      page.getByRole("button", { name: "Đang lưu…" }),
    ).toBeDisabled();
    // Repeated Enter must not submit a second save.
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Chào mừng bạn đến Tinh Hoa Việt" }),
    ).toHaveCount(0);
    await expect(page).toHaveURL(
      "/complete-profile?next=" + encodeURIComponent(destination),
    );
    await expect(page.getByText(/Đã lưu hồ sơ/)).toHaveCount(0);
  } finally {
    release.resolve();
  }

  await expect(page).toHaveURL(destination);

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Chào mừng bạn đến Tinh Hoa Việt",
    }),
  ).toBeVisible();
}

for (const [failure, scenario] of [
  [undefined, "a single save"],
  [409, "a username conflict and retry"],
  [503, "a service outage and retry"],
] as const) {
  test(`profile return destination survives refresh after ${scenario}`, async ({
    page,
  }) => {
    const port = Number(process.env.E2E_MOCK_PORT ?? 4010);
    const session = await page.request.post(
      `http://127.0.0.1:${port}/api/v1/auth/firebase/exchange`,
      { data: { idToken: "e2e-onboarding-token" } },
    );
    expect(session.ok()).toBe(true);
    if (failure) {
      await page.route(
        "**/api/v1/auth/onboarding",
        (route) =>
          route.fulfill({
            status: failure,
            json: {
              success: false,
              error:
                failure === 503
                  ? {
                      code: "SERVICE_UNAVAILABLE",
                      message: "Service unavailable.",
                    }
                  : {
                      code: "USERNAME_UNAVAILABLE",
                      message: "Username unavailable.",
                    },
            },
          }),
        { times: 1 },
      );
    }
    let saves = 0;
    let checks = 0;
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/v1/auth/onboarding"
      )
        saves++;
    });
    await page.route("**/api/v1/community/username-availability?*", (route) => {
      checks++;
      return route.fulfill({
        json: { success: true, data: { available: true } },
      });
    });
    const destination = "/workspace?tab=overview&source=profile";
    await page.goto(
      "/complete-profile?next=" + encodeURIComponent(destination),
    );
    const arrivals: string[] = [];
    page.on("framenavigated", (frame) => {
      if (frame !== page.mainFrame()) return;
      const url = new URL(frame.url());
      if (url.pathname === "/workspace")
        arrivals.push(url.pathname + url.search);
    });
    await saveProfile(page, () => checks, failure, destination);
    expect(arrivals).toEqual([destination]);
    await page.reload();
    await expect(page).toHaveURL(destination);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Chào mừng bạn đến Tinh Hoa Việt",
      }),
    ).toBeVisible();
    await expect(page.getByLabel("Username")).toHaveCount(0);
    expect(saves).toBe(failure ? 2 : 1);
  });
}

test("Firebase verification keeps only a single local destination when returning to login", async ({
  page,
}) => {
  const query = new URLSearchParams({
    next: "/community/mine?status=DRAFT&page=2",
  });
  const login = page.getByRole("link", { name: "Đến trang đăng nhập" });
  // No live identity provider. An expired link must still support resending via login.
  await page.goto("/auth/action?mode=verifyEmail&" + query);
  await expect(
    page.getByRole("alert").filter({ hasText: "Liên kết không hợp lệ" }),
  ).toContainText("đã hết hạn");
  await expect(login).toHaveAttribute("href", "/login?" + query);
  await login.click();
  await expect(page).toHaveURL("/login?" + query);
  const limit = new URLSearchParams({ next: "/" + "a".repeat(511) });
  await page.goto("/auth/action?mode=verifyEmail&" + limit);
  await expect(login).toHaveAttribute("href", "/login?" + limit);
  for (const params of [
    "mode=verifyEmail&" + limit + "b",
    "mode=verifyEmail&" +
      new URLSearchParams({ next: "/works?q=" + "ệ".repeat(56) }),
    "mode=verifyEmail&next=//outside.invalid",
    "mode=verifyEmail&next=/works&next=/login",
    "mode=verifyEmail&next=%2Fworks%3Ftoken%3Dfixture",
    "mode=recoverEmail&next=/works",
  ]) {
    await page.goto("/auth/action?" + params);
    await expect(login).toHaveAttribute("href", "/login");
  }
});
