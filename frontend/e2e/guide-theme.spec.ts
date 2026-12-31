import { expect, test, type BrowserContext } from "@playwright/test";

import { selectPublicTheme } from "./public-theme";

const article = {
  id: "guide-e2e-1",
  title: "Hướng dẫn tra cứu",
  slug: "huong-dan-tra-cuu",
  summary: "Cách tìm nội dung đã công bố.",
  category: "getting-started",
  audiences: ["PUBLIC"],
  bodyHtml: "<h2>Bắt đầu</h2><p>Mở thư viện.</p>",
  status: "PUBLISHED",
  sortOrder: 1,
  version: 1,
  readingMinutes: 1,
  publishedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

async function asMember(context: BrowserContext, persona = "applicant") {
  await context.addCookies(
    ["access", "refresh", "csrf", "e2e_persona"].map((name) => ({
      name: "cns_" + name,
      value: name === "e2e_persona" ? persona : "e2e-" + name,
      domain: "127.0.0.1",
      path: "/",
    })),
  );
}

test("content pages expose a single page title", async ({ page, context }) => {
  await asMember(context);
  await page.route("**/api/v1/events**", (route) =>
    route.fulfill({
      json: {
        success: true,
        data: route.request().url().includes("/me/registrations")
          ? { registrations: [] }
          : { events: [] },
        meta: { page: 1, pageSize: 20, total: 0, requestId: "empty-events" },
      },
    }),
  );
  for (const [path, title] of [
    ["/events", "Sự kiện cộng đồng"],
    ["/process", "Quy trình đề cử và xác lập"],
    ["/policies", "Điều khoản sử dụng & Chính sách quyền riêng tư."],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  }
});

for (const persona of ["applicant", "reviewer", "super-admin"]) {
  test(`account guide header actions remain accessible for ${persona}`, async ({
    page,
    context,
  }, info) => {
    test.skip(info.project.name !== "desktop-chrome");
    await asMember(context, persona);
    await page.goto("/help");
    await page.addStyleTag({ content: "html {font-size:200% !important}" });
    const header = page.locator(".dashboard-context-header");
    const bell = header.getByRole("button", { name: /thông báo/i });
    await bell.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Thông báo gần đây" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Đóng thông báo" }).click();
    await expect(bell).toBeFocused();
    for (const name of ["Giao diện tối", "Giao diện sáng", "Theo thiết bị"]) {
      const toggle = header.getByRole("button", { name });
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
    }
    const install = header.locator(".dashboard-context-header__install");
    await expect(install).toHaveAccessibleName(/cài/i);
    await expect(install).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hướng dẫn sử dụng",
    );
  });
}

test("account guide keeps header controls reachable with enlarged text", async ({
  page,
  context,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome");
  await asMember(context);
  await page.goto("/help");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Hướng dẫn sử dụng",
  );
  await page.addStyleTag({ content: "html {font-size:200% !important}" });
  const header = page.locator(".dashboard-context-header");
  const logout = header.getByRole("button", { name: "Đăng xuất" });
  for (const width of [1440, 1280, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(logout).toBeInViewport({ ratio: 1 });
    await logout.focus();
    await expect(logout).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(width);
  }
});

for (const parent of ["/guide", "/help"]) {
  test(`deep links and missing articles return to ${parent}`, async ({
    page,
    context,
  }) => {
    const api =
      parent === "/help"
        ? "/api/v1/guide/articles"
        : "/api/v1/public/guide/articles";
    if (parent === "/help") {
      await asMember(context);
    }
    const meta = {
      requestId: "guide-deep-link",
      page: 1,
      pageSize: 100,
      total: 1,
    };
    await page.route(`**${api}*`, (route) =>
      route.fulfill({ json: { success: true, data: [article], meta } }),
    );
    await page.route(`**${api}/${article.slug}`, (route) =>
      route.fulfill({ json: { success: true, data: article, meta } }),
    );
    await page.route(`**${api}/missing-fixture`, (route) =>
      route.fulfill({
        status: 404,
        json: {
          success: false,
          error: { code: "NOT_FOUND", message: "Missing" },
          meta,
        },
      }),
    );
    for (const missing of [false, true]) {
      await page.goto(
        `${parent}/${missing ? "missing-fixture" : article.slug}`,
      );
      await page.addStyleTag({ content: "html {font-size:200% !important}" });
      const title = page.getByRole("heading", { level: 1 });
      await expect(title).toHaveText(
        missing ? "Không tìm thấy hướng dẫn" : article.title,
      );
      const back = page.getByRole("link", {
        name: missing ? "Về danh sách hướng dẫn" : "Tất cả hướng dẫn",
        exact: true,
      });
      await expect(back).toHaveAttribute("href", parent);
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        .toBe(true);
      await back.click();
      await expect(page).toHaveURL(parent);
      await expect(title).toHaveText("Hướng dẫn sử dụng");
    }
  });
}

test("guide actions keep readable colors in both themes", async ({ page }) => {
  await page.route("**/api/v1/public/guide/articles*", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: [article],
        meta: {
          requestId: "guide-theme-e2e",
          page: 1,
          pageSize: 100,
          total: 1,
        },
      }),
    }),
  );
  await page.goto("/guide");

  const primary = page.getByRole("button", { name: "Tìm", exact: true });
  const articleTitle = page.locator("#all-guides a h3").first();
  await expect(articleTitle).toBeVisible();
  const hasHover = await page.evaluate(
    () => window.matchMedia("(hover: hover)").matches,
  );

  await selectPublicTheme(page, "Giao diện sáng");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(primary).toHaveCSS("background-color", "rgb(157, 0, 0)");
  await expect(primary).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(articleTitle).toHaveCSS("color", "rgb(36, 21, 21)");
  if (hasHover) {
    await articleTitle.hover();
    await expect(articleTitle).toHaveCSS("color", "rgb(157, 0, 0)");
  }

  await selectPublicTheme(page, "Giao diện tối");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(primary).toHaveCSS("background-color", "rgb(246, 197, 21)");
  await expect(primary).toHaveCSS("color", "rgb(36, 21, 21)");
  await expect(articleTitle).toHaveCSS("color", "rgb(255, 249, 243)");
  if (hasHover) {
    await articleTitle.hover();
    await expect(articleTitle).toHaveCSS("color", "rgb(246, 197, 21)");
  }
});
