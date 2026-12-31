import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { selectWorkspaceTheme } from "./workspace-theme";

async function session(context: BrowserContext, persona: string) {
  await context.clearCookies();
  await context.addCookies(
    [
      ["cns_access", "e2e-access"],
      ["cns_refresh", "e2e-refresh"],
      ["cns_csrf", "e2e-csrf"],
      ["cns_e2e_persona", persona],
    ].map(([name, value]) => ({
      name: name!,
      value: value!,
      domain: "127.0.0.1",
      path: "/",
    })),
  );
}
async function fits(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  const bar = page.locator(".site-mobile-navigation");
  if (await bar.isVisible()) {
    expect(
      await bar.locator('[aria-current="page"]').count(),
    ).toBeLessThanOrEqual(1);
    expect(await bar.getByRole("button").count()).toBe(0);
    for (const link of await bar.getByRole("link").all()) {
      const box = await link.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(
        await link
          .locator("span")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBe(true);
    }
  }
}

test("public footer focus stays above the mobile navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/verify/demo-token");
  await page.locator(".digital-certificate").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const bar = page.locator(".site-mobile-navigation");
  await expect(bar).toBeVisible();
  const links = page.locator(".public-footer a:visible");
  await bar.getByRole("link").last().focus();
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await page.keyboard.press("Tab");
    const link = links.nth(i);
    await expect(link).toBeFocused();
    await expect
      .poll(async () => {
        const target = await link.boundingBox();
        const navigation = await bar.boundingBox();
        return (
          !!target &&
          !!navigation &&
          target.y >= 0 &&
          target.y + target.height <= navigation.y
        );
      })
      .toBe(true);
  }
});

test("public navigation reserves the full bar and reflows the drawer at large text sizes", async ({
  page,
  context,
}) => {
  await page.goto("/install");
  await page.evaluate(() => document.fonts.ready);
  const cdp = await context.newCDPSession(page);
  const menu = page.locator(".public-header__menu");
  const drawer = page.locator(".public-mobile-nav");
  const bar = page.locator(".site-mobile-navigation");
  for (const [width, height, side, bottom, percent] of [
    [844, 390, 44, 21, 100],
    [320, 640, 0, 34, 200],
    [390, 844, 0, 34, 200],
    [667, 375, 44, 21, 200],
    [320, 640, 0, 0, 100],
  ] as const) {
    await page.setViewportSize({ width, height });
    await cdp.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { top: 0, left: side, right: side, bottom },
    });
    await page.evaluate((size) => {
      document.documentElement.style.fontSize = size + "%";
    }, percent);
    await fits(page);
    const brand = await page
      .locator(".public-header .brand-mark")
      .boundingBox();
    expect(brand!.x).toBeGreaterThanOrEqual(side);
    const trigger = await menu.boundingBox();
    expect(trigger!.x + trigger!.width).toBeLessThanOrEqual(width - side);
    await expect
      .poll(() =>
        bar.evaluate((el) => {
          const reserved = parseFloat(
            getComputedStyle(el.closest(".public-shell")!).paddingBottom,
          );
          return Math.abs(reserved - el.getBoundingClientRect().height);
        }),
      )
      .toBeLessThanOrEqual(1);
    await menu.click();
    await expect(drawer).toBeVisible();
    await expect(
      drawer.locator(".navigation-drawer-heading button"),
    ).toBeFocused();
    // The entry animation translates the drawer while focus is already inside.
    await drawer.evaluate(async (el) => {
      await Promise.all(
        el.getAnimations().map((animation) => animation.finished),
      );
    });
    const panel = await drawer.evaluate((el) => ({
      overflow: el.scrollWidth - el.clientWidth,
      closeRight: el.querySelector("button")!.getBoundingClientRect().right,
      titleLeft: el.querySelector("h2")!.getBoundingClientRect().left,
    }));
    expect(panel.overflow).toBeLessThanOrEqual(1);
    expect(panel.closeRight).toBeLessThanOrEqual(width - side);
    expect(panel.titleLeft).toBeGreaterThanOrEqual(side);
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();

    if (percent === 200 && height < width) {
      const firstFooterLink = page.locator(".public-footer a:visible").first();
      await bar.getByRole("link").last().focus();
      await page.keyboard.press("Tab");
      await expect(firstFooterLink).toBeFocused();
      await expect
        .poll(
          () =>
            firstFooterLink.evaluate((link) => {
              const rect = link.getBoundingClientRect();
              return link.contains(
                document.elementFromPoint(
                  rect.x + rect.width / 2,
                  rect.y + rect.height / 2,
                ),
              );
            }),
          { timeout: 3000 },
        )
        .toBe(true);
    }
  }
});

test("desktop navigation omits the redundant About menu", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop-chrome");
  await page.goto("/");
  await expect(page.locator(".public-about-menu")).toHaveCount(0);
});

test("search overlay respects both themes at phone and desktop widths", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop-chrome");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/verify");
  for (const theme of ["Giao diện sáng", "Giao diện tối"]) {
    await page
      .getByRole("button", { name: theme, exact: true })
      .first()
      .click();
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const trigger = page.getByRole("button", { name: "Mở tìm kiếm" });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "Tìm kiếm đề cử" });
      await expect(dialog.getByRole("combobox")).toBeFocused();
      const box = await dialog.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      const scan = await new AxeBuilder({ page })
        .include("#navigation-search")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(scan.violations).toEqual([]);
      await page.screenshot({
        path: info.outputPath(`search-${theme}-${width}.png`),
        animations: "disabled",
      });
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
  }
});

test("navigation fits nine widths in two themes with working grouped drawers", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop-chrome");
  test.setTimeout(240_000);
  await page.goto("/");
  for (const theme of ["Giao diện sáng", "Giao diện tối"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page
      .getByRole("button", { name: theme, exact: true })
      .first()
      .click();
    for (const width of [320, 360, 375, 390, 414, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await fits(page);
      if (width < 1024) {
        const bar = page.getByRole("navigation", {
          name: "Điều hướng di động",
        });
        await expect(bar.getByRole("link")).toHaveCount(5);
        await page
          .getByRole("button", { name: "Mở điều hướng", exact: true })
          .click();
        const drawer = page.getByRole("dialog", {
          name: "Điều hướng công khai",
        });
        await expect(drawer).toBeVisible();
        await expect(
          drawer.getByRole("group", { name: "Tham gia", exact: true }),
        ).toBeVisible();
        await expect(
          drawer.getByRole("link", { name: "Thư viện ảnh", exact: true }),
        ).toHaveCount(0);
        expect(await page.evaluate(() => document.body.style.overflow)).toBe(
          "hidden",
        );
        if (width === 390)
          await page.screenshot({
            animations: "disabled",
            path: info.outputPath(`drawer-${theme}-${width}.png`),
          });
        await page.keyboard.press("Escape");
        await expect(drawer).toHaveCount(0);
        await expect(
          page.getByRole("button", { name: "Mở điều hướng", exact: true }),
        ).toBeFocused();
        expect(
          await page.evaluate(() => document.body.style.overflow),
        ).not.toBe("hidden");
      }
      if (width === 390 || width === 1440)
        await page.screenshot({
          animations: "disabled",
          path: info.outputPath(`header-${theme}-${width}.png`),
        });
    }
  }
});

test("anchors, back, forward, focus trap and search stay usable on mobile", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/works");
  const trigger = page.getByRole("button", {
    name: "Mở điều hướng",
    exact: true,
  });
  await trigger.click();
  const drawer = page.getByRole("dialog", { name: "Điều hướng công khai" });
  const close = drawer.getByRole("button", {
    name: "Đóng điều hướng",
    exact: true,
  });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    drawer.getByRole("link", { name: "Đăng ký", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await page
    .getByRole("navigation", { name: "Điều hướng di động" })
    .getByRole("link", { name: "Trang chủ", exact: true })
    .click();
  await expect(drawer).toHaveCount(0);
  await page
    .getByRole("link", { name: "Xem văn bản thành lập", exact: true })
    .click();
  await expect(page).toHaveURL(/#van-ban-thanh-lap$/);
  await expect(page.locator("#van-ban-thanh-lap")).toBeInViewport();
  await trigger.click();
  await page.goBack();
  await expect(drawer).toHaveCount(0);
  await page.goForward();
  await expect(page).toHaveURL(/#van-ban-thanh-lap$/);
  await page.getByRole("button", { name: "Mở tìm kiếm" }).click();
  const search = page.getByRole("dialog", { name: "Tìm kiếm đề cử" });
  const input = search.getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill("văn hóa");
  await search.getByRole("button", { name: "Xóa nội dung tìm kiếm" }).click();
  await expect(input).toHaveValue("");
  await expect(input).toBeFocused();
  await input.fill("văn hóa");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/works\?query=/);
  await expect(search).toHaveCount(0);
  await page.getByRole("button", { name: "Mở tìm kiếm" }).click();
  await expect(
    search.getByRole("link", { name: "Bạn cần tra cứu bằng xác lập?" }),
  ).toHaveAttribute("href", "/verify");
  await page.screenshot({
    animations: "disabled",
    path: info.outputPath("search-mobile.png"),
  });
  const scan = await new AxeBuilder({ page })
    .include("#navigation-search")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(scan.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Mở tìm kiếm" })).toBeFocused();
  await trigger.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(drawer).toHaveCount(0);
});

test("workspaces preserve applicant reviewer and administrator entry points", async ({
  page,
  context,
}, info) => {
  test.setTimeout(240_000);
  test.skip(info.project.name !== "desktop-chrome");
  for (const [persona, path, label] of [
    ["applicant", "/workspace", "Điều hướng di động"],
    ["reviewer", "/reviews", "Điều hướng công việc"],
    ["super-admin", "/admin", ""],
  ] as const) {
    await session(context, persona);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    if (label)
      await expect(page.getByRole("navigation", { name: label })).toBeVisible();
    if (persona === "reviewer") {
      const bar = page.getByRole("navigation", { name: label });
      await expect(
        bar.getByRole("link", { name: "Thẩm định", exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(
        bar.getByRole("link", { name: "Công việc", exact: true }),
      ).toHaveAttribute("href", "/work-allocations");
      await expect(
        bar.getByRole("link", { name: "Gửi hồ sơ", exact: true }),
      ).toHaveCount(0);
    }
    for (const theme of ["Giao diện sáng", "Giao diện tối"] as const) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await selectWorkspaceTheme(page, theme);
      for (const width of [320, 360, 375, 390, 414, 430, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await fits(page);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page
        .getByRole("button", {
          name:
            persona === "super-admin"
              ? "Mở điều hướng quản trị"
              : "Mở điều hướng workspace",
        })
        .click();
      const drawer = page.getByRole("dialog");
      await expect(drawer).toBeVisible();
      if (persona === "super-admin") {
        const staffLink = drawer.getByRole("link", {
          name: "Nhân viên",
          exact: true,
        });
        await expect(staffLink).toBeVisible();
        await page.keyboard.press("Escape");
        await page
          .getByRole("button", { name: "Mở điều hướng quản trị" })
          .click();
        await expect(
          drawer.getByRole("link", { name: "Nhân viên", exact: true }),
        ).toBeVisible();
      }
      await page.screenshot({
        animations: "disabled",
        path: info.outputPath(`${persona}-${theme}-drawer.png`),
      });
      await page.keyboard.press("Escape");
    }
  }
});

test("admin sidebar opens the selected page without preloading sibling routes", async ({
  context,
  page,
}, info) => {
  test.skip(info.project.name !== "desktop-chrome");
  await session(context, "super-admin");
  const prefetched = new Set<string>();
  page.on("request", (request) => {
    if (request.headers()["next-router-prefetch"])
      prefetched.add(new URL(request.url()).pathname);
  });
  await page.goto("/admin/dashboard");
  const links = page.locator(
    '.dashboard-sidebar a.dashboard-navigation__link[href^="/admin/"]:not([aria-current])',
  );
  await expect(links.first()).toBeVisible();
  const paths = await links.evaluateAll((items) =>
    items.map((a) => (a as HTMLAnchorElement).pathname),
  );
  expect(paths.length).toBeGreaterThan(1);
  await links.first().focus();
  expect(paths.slice(1).filter((path) => prefetched.has(path))).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === paths[0]);
});

for (const member of [false, true]) {
  test(`mobile submission opens the correct destination for ${member ? "applicant" : "guest"}`, async ({
    page,
    context,
  }) => {
    if (member) await session(context, "applicant");
    await page.setViewportSize({ width: 390, height: 844 });
    const destination = "/dossiers/new";
    let prefetches = 0;
    page.on("request", (request) => {
      if (
        request.headers()["next-router-prefetch"] &&
        new URL(request.url()).pathname === destination
      )
        prefetches++;
    });
    await page.goto("/verify/demo-token");
    await expect(page.locator(".digital-certificate")).toBeVisible();
    const submit = page
      .getByRole("navigation", { name: "Điều hướng di động" })
      .getByRole("link", { name: "Gửi hồ sơ" });
    await expect(submit).toHaveAttribute("href", destination);
    await submit.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL((url) =>
      member
        ? url.pathname === destination
        : url.pathname === "/login" &&
          url.searchParams.get("next") === destination,
    );
    if (member) {
      await expect(page.locator(".dossier-create-form")).toBeVisible();
    } else {
      expect(prefetches).toBe(0);
    }
  });
}

test("mobile reviewer opens account on demand from the bottom bar", async ({
  page,
  context,
}) => {
  await session(context, "reviewer");
  await page.setViewportSize({ width: 390, height: 844 });
  let accountPrefetches = 0;
  page.on("request", (request) => {
    if (
      request.headers()["next-router-prefetch"] &&
      new URL(request.url()).pathname === "/account"
    )
      accountPrefetches++;
  });
  await page.goto("/workspace");
  const account = page
    .getByRole("navigation", { name: "Điều hướng công việc" })
    .getByRole("link", { name: "Tài khoản", exact: true });
  await expect(account).toHaveAttribute("href", "/account");
  await expect(
    page.getByRole("heading", { name: "Hồ sơ chờ thẩm định", exact: true }),
  ).toBeVisible();
  expect(accountPrefetches).toBe(0);
  await account.click();
  await expect(page).toHaveURL((url) => url.pathname === "/account");
});
