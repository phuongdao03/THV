import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { expectOfflineShellOnly, updateWorker } from "./pwa-worker";

async function seedSession(context: BrowserContext, refreshOnly = false) {
  await context.addCookies(
    [
      ...(refreshOnly ? [] : [["cns_access", "e2e-access", true] as const]),
      ["cns_refresh", "e2e-refresh", true] as const,
      ["cns_csrf", "e2e-csrf", false] as const,
      ["cns_e2e_persona", "applicant", false] as const,
    ].map(([name, value, httpOnly]) => ({
      name,
      value,
      httpOnly,
      domain: "127.0.0.1",
      path: "/",
      sameSite: "Lax" as const,
    })),
  );
}

async function expectAccount(page: Page) {
  const accountMenu = page.getByLabel("Mở điều hướng tài khoản");
  // A refresh-only session renders the loading shell before its identity arrives.
  await expect(accountMenu).toHaveCount(1);
  if (await accountMenu.isVisible()) {
    await expect(accountMenu).toBeVisible();
  } else {
    const mobileMenu = page.getByRole("dialog", {
      name: "Điều hướng công khai",
    });
    if (!(await mobileMenu.isVisible())) {
      await page
        .getByRole("button", { name: "Mở điều hướng", exact: true })
        .click();
    }
    await expect(
      mobileMenu.getByRole("link", { name: "Không gian cá nhân" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Đóng điều hướng", exact: true })
      .click();
  }
  await expect(
    page.getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Đăng ký", exact: true }),
  ).toHaveCount(0);
}

async function logout(page: Page) {
  const accountMenu = page.getByLabel("Mở điều hướng tài khoản");
  if (await accountMenu.isVisible()) {
    await accountMenu.click();
  } else {
    const mobileMenu = page.getByRole("dialog", {
      name: "Điều hướng công khai",
    });
    if (!(await mobileMenu.isVisible())) {
      await page
        .getByRole("button", { name: "Mở điều hướng", exact: true })
        .click();
    }
  }
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
}

async function expectGuestAfterLogout(page: Page) {
  await expect(page.getByLabel("Mở điều hướng tài khoản")).toHaveCount(0);
  // The desktop entry remains in the DOM but is hidden on mobile.
  const loginLink = page.locator(".public-header__login");
  // The authenticated menu also disappears during the intermediate session
  // verification state. Wait for the actual guest state before reopening it.
  await expect(loginLink).toHaveCount(1);
  const isDesktopHeader = await page.evaluate(
    () => window.matchMedia("(min-width: 64rem)").matches,
  );
  if (isDesktopHeader) {
    await expect(loginLink).toBeVisible();
  } else {
    const mobileMenu = page.getByRole("dialog", {
      name: "Điều hướng công khai",
    });
    if (!(await mobileMenu.isVisible())) {
      await page
        .getByRole("button", { name: "Mở điều hướng", exact: true })
        .click();
    }
    await expect(
      mobileMenu.getByRole("link", { name: "Đăng nhập", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Đóng điều hướng", exact: true })
      .click();
  }
  await expect(page.getByLabel("Mở điều hướng tài khoản")).toHaveCount(0);
}

test("guest account actions resolve at every requested viewport", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [360, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const menuButton = page.getByRole("button", {
      name: "Mở điều hướng",
      exact: true,
    });
    const useMenu = await menuButton.isVisible();
    if (useMenu) await menuButton.click();
    const actions = useMenu
      ? page.getByRole("dialog", { name: "Điều hướng công khai" })
      : page.getByRole("banner");
    await expect(
      actions.getByRole("link", { name: "Đăng nhập", exact: true }).first(),
    ).toBeVisible();
    await expect(
      actions.getByRole("link", { name: "Đăng ký", exact: true }).first(),
    ).toBeVisible();
    if (useMenu)
      await page
        .getByRole("button", { name: "Đóng điều hướng", exact: true })
        .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("public account survives reload and returns to guest after logout", async ({
  page,
  context,
}) => {
  await seedSession(context);
  await page.goto("/");
  await expectAccount(page);
  await page.reload();
  await expectAccount(page);
  await logout(page);
  await expectGuestAfterLogout(page);
});

test("public home recovers a refresh-only session", async ({
  page,
  context,
}) => {
  await seedSession(context, true);
  await page.goto("/");
  await expectAccount(page);
});

for (const unavailable of [false, true]) {
  test(`logout in another tab hides the profile during a delayed ${unavailable ? "503" : "session check"}`, async ({
    page,
    context,
  }) => {
    await seedSession(context);
    const destination = "/account?section=profile";
    await page.goto(destination);
    const profile = page.getByLabel("Họ và tên");
    await expect(profile).toHaveValue("Nguyễn Minh Anh");

    const login = "/login?next=" + encodeURIComponent(destination);
    let arrivals = 0;
    page.on("framenavigated", (frame) => {
      if (
        frame === page.mainFrame() &&
        new URL(frame.url()).pathname === "/login"
      )
        arrivals++;
    });
    const other = await context.newPage();
    const resume = Promise.withResolvers<void>();
    try {
      await other.goto("/");
      await expectAccount(other);
      await page.route("**/api/v1/auth/me", async (route) => {
        await resume.promise;
        if (unavailable) {
          await route.fulfill({
            status: 503,
            json: {
              success: false,
              error: { code: "UNAVAILABLE", message: "Unavailable" },
            },
          });
        } else {
          await route.continue();
        }
      });
      const recheck = page.waitForRequest("**/api/v1/auth/me");
      await Promise.all([logout(other), recheck]);
      await expect(page.getByText("Đang xác thực phiên…")).toBeVisible();
      await expect(profile).toHaveCount(0);
      await expect(page.getByText("Nguyễn Minh Anh")).toHaveCount(0);
      resume.resolve();

      await expect(page).toHaveURL(login);
      await expect(profile).toHaveCount(0);
      expect(arrivals).toBe(1);
      await page.reload();
      await expect(page).toHaveURL(login);
      await expect(profile).toHaveCount(0);
    } finally {
      resume.resolve();
      await other.close();
    }
  });
}

test("logout updates another already-open public tab", async ({
  page,
  context,
}) => {
  await seedSession(context);
  const initialTabProfile = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/api/v1/users/me";
  });
  await page.goto("/");
  await expectAccount(page);
  expect((await initialTabProfile).ok()).toBe(true);
  const other = await context.newPage();
  try {
    await other.goto("/");
    await expectAccount(other);
    await logout(other);
    await expectGuestAfterLogout(page);
    await expect(page.getByRole("banner")).toBeVisible();
  } finally {
    await other.close();
  }
});

test("worker update keeps logout across tabs and offline reload", async ({
  page,
  context,
}) => {
  await seedSession(context);
  const other = await context.newPage();
  // A controller shared by both tabs does not prove both registration calls
  // finished. A late /sw.js registration can replace the simulated update.
  for (const tab of [page, other]) {
    await tab.addInitScript(() => {
      const workers = navigator.serviceWorker;
      const register = workers.register.bind(workers);
      workers.register = async (url, options) => {
        const registration = await register(url, options);
        if (String(url) === "/sw.js") performance.mark("initial-sw-registered");
        return registration;
      };
    });
    const profile = tab.waitForResponse(
      (response) => new URL(response.url()).pathname === "/api/v1/users/me",
    );
    await tab.goto(tab === page ? "/works" : "/");
    expect((await profile).ok()).toBe(true);
    await expectAccount(tab);
    await tab.waitForFunction(
      () => performance.getEntriesByName("initial-sw-registered").length > 0,
    );
  }
  await updateWorker(other, page);
  const ended = other.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/v1/auth/logout" &&
      response.request().method() === "POST",
  );
  await logout(other);
  expect((await ended).status()).toBe(204);
  await expectGuestAfterLogout(page);
  await expectGuestAfterLogout(other);
  await expectOfflineShellOnly(page);
  const destination = "/account?section=profile";
  const profile = other.getByLabel("Họ và tên");
  try {
    await context.setOffline(true);
    const response = await page.reload();
    expect(response?.fromServiceWorker()).toBe(true);
    await expect(
      page.getByRole("heading", { name: "Bạn đang ngoại tuyến" }),
    ).toBeVisible();
    await expect(page.getByLabel("Mở điều hướng tài khoản")).toHaveCount(0);
    const protectedResponse = await other.goto(destination);
    expect(protectedResponse?.fromServiceWorker()).toBe(true);
    await expect(
      other.getByRole("heading", { name: "Bạn đang ngoại tuyến" }),
    ).toBeVisible();
    await expect(profile).toHaveCount(0);
    await expect(other.locator("body")).not.toContainText("Nguyễn Minh Anh");
    await expect(other.locator("script, link[rel=preload]")).toHaveCount(0);
  } finally {
    await context.setOffline(false);
  }
  await page.getByRole("link", { name: "Thử kết nối lại" }).click();
  await expect(page).toHaveURL("/");
  // The guest header can render before the first tab finishes reconnecting.
  await page.waitForLoadState("load");
  await expectGuestAfterLogout(page);
  await other.reload();
  await expect(other).toHaveURL(
    "/login?next=" + encodeURIComponent(destination),
  );
  await expect(profile).toHaveCount(0);
  expect((await other.request.get("/api/v1/auth/me")).status()).toBe(401);
  const home = await other.goto("/");
  expect(home?.ok()).toBe(true);
  await expectGuestAfterLogout(other);
  const reloaded = await other.reload();
  expect(reloaded?.ok()).toBe(true);
  await expectGuestAfterLogout(other);
  await expectOfflineShellOnly(page);
});
