import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const scenario of [
  "filtered",
  "duplicate by keyboard",
  "duplicate by pointer",
]) {
  const filtered = scenario === "filtered";
  test(`Back restores the selected library tile for ${scenario}`, async ({
    page,
  }, testInfo) => {
    const path = filtered
      ? "/works?query=video&category=brand&tag=featured&sort=popular&publishedFrom=2026-01-01"
      : "/works";
    await page.goto(path);
    const tile = page
      .getByTestId("public-album-grid")
      .getByRole("link", { name: /Xem đề cử/ })
      .first();
    if (!filtered)
      await expect(page.getByTestId("catalog-featured")).toBeVisible();
    await expect(
      page.locator(
        'select[name="category"] option[value="brand"]:not([hidden])',
      ),
    ).toBeAttached({ timeout: 45000 });
    await expect(page.locator('select[name="category"]')).toHaveValue(
      filtered ? "brand" : "",
    );
    if (filtered) {
      await expect(
        page.getByTestId("public-album-grid").getByRole("article"),
      ).toHaveCount(12);
      await page.getByRole("link", { name: "Trang sau" }).click();
      await expect(
        page.getByRole("navigation", { name: "Phân trang đề cử" }),
      ).toContainText("Trang 2 / 2");
      expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
        query: "video",
        category: "brand",
        tag: "featured",
        sort: "popular",
        publishedFrom: "2026-01-01",
        page: "2",
      });
    }
    const returnUrl = page.url();
    await page.evaluate(() => document.fonts.ready);
    // Measure at activation, not during pagination scroll or the link's hover animation.
    await tile.evaluate((el) => {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.addEventListener(
        "click",
        () => {
          const card = el.closest("article")!;
          sessionStorage.setItem(
            "e2e-card-top",
            String(card.getBoundingClientRect().top),
          );
        },
        { once: true },
      );
    });
    if (scenario === "duplicate by pointer") await tile.click();
    else await tile.press("Enter");
    await expect(page).toHaveURL(/\/works\/video-chao-mung-tinh-hoa-viet$/);
    await page.goBack();
    await expect(page).toHaveURL(returnUrl);
    await expect(tile).toBeFocused();
    await expect(page.locator('select[name="category"]')).toHaveValue(
      filtered ? "brand" : "",
    );
    await expect(page.locator('select[name="tag"]')).toHaveValue(
      filtered ? "featured" : "",
    );
    await expect(
      page.locator('input[type="date"][name="publishedFrom"]'),
    ).toHaveValue(filtered ? "2026-01-01" : "");
    const top = await page.evaluate(() =>
      Number.parseFloat(sessionStorage.getItem("e2e-card-top") ?? ""),
    );
    expect(Number.isFinite(top)).toBe(true);
    await expect
      .poll(() =>
        tile
          .evaluate((el) => el.closest("article")!.getBoundingClientRect().top)
          .then((y) => Math.abs(y - top)),
      )
      .toBeLessThan(4);
    await expect(page.getByLabel("Tìm đề cử", { exact: true })).toHaveValue(
      filtered ? "video" : "",
    );
    await expect(page.getByLabel("Sắp xếp")).toHaveValue(
      filtered ? "popular" : "newest",
    );
    if (!filtered) return;
    await page.getByRole("link", { name: "Bỏ danh mục Thương hiệu" }).click();
    await expect(page.locator('select[name="category"]')).toHaveValue("");
    expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
      query: "video",
      tag: "featured",
      sort: "popular",
      publishedFrom: "2026-01-01",
    });
    if (testInfo.project.name === "mobile-chrome")
      await page.getByRole("button", { name: /Bộ lọc/ }).click();
    await page.getByRole("link", { name: "Xóa tất cả", exact: true }).click();
    await expect(page).toHaveURL("/works");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByLabel("Tìm đề cử", { exact: true })).toHaveValue("");
    await expect(page.getByLabel("Sắp xếp")).toHaveValue("newest");
  });
}

test("returns to the filtered results when the selected work is no longer listed", async ({
  page,
}) => {
  await page.goto("/works?query=video&page=2");
  const grid = page.getByTestId("public-album-grid");
  await expect(
    page.locator('select[name="category"] option[value="brand"]:not([hidden])'),
  ).toBeAttached({ timeout: 45000 });
  const tile = grid.getByRole("link").first();
  await expect(tile.locator("img").first()).toHaveAttribute(
    "srcset",
    /coverWidth=640/,
  );
  await tile
    .locator("img")
    .first()
    .evaluate((img: HTMLImageElement) => img.decode());
  await tile.press("Enter");
  await expect(page).toHaveURL(/\/works\/video-chao-mung-tinh-hoa-viet$/);
  const requested = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();
  await page.route("**/api/v1/public/works?*", async (route) => {
    requested.resolve();
    await resume.promise;
    await route.fulfill({
      json: {
        success: true,
        data: [],
        meta: { page: 2, pageSize: 12, total: 12 },
      },
    });
  });
  try {
    await page.goBack();
    await expect(page).toHaveURL("/works?query=video&page=2");
    await expect(
      page.getByRole("status", { name: "Đang tải danh sách đề cử" }),
    ).toBeVisible({ timeout: 4000 });
    await expect(grid).toHaveCount(0);
    await requested.promise;
  } finally {
    resume.resolve();
  }
  await expect(page.getByText("Trang này không có tác phẩm")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Kết quả phù hợp" }),
  ).toBeFocused();
  await expect(grid).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Về trang đầu" }),
  ).toHaveAttribute("href", "/works?query=video&sort=newest");
});

test.describe("Responsive catalog covers", () => {
  test.use({ deviceScaleFactor: 1.5 });
  test("selects an adequate source for the album at both breakpoints", async ({
    page,
  }, testInfo) => {
    const mobile = testInfo.project.name === "mobile-chrome";
    const width = mobile ? 680 : 1280;
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/works?query=video");
    const cards = page.getByTestId("public-album-grid").getByRole("article");
    await expect(cards).toHaveCount(12);
    const cover = cards.first().locator("img").first();
    // Hydration can replace the image while decode() is pending. Resolve the
    // current card again and require a successful decode on a connected image.
    await expect(async () => {
      const image = await cover.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return {
          connected: img.isConnected,
          width: img.clientWidth,
          source: Number(
            new URL(img.currentSrc).searchParams.get("coverWidth"),
          ),
          dpr: devicePixelRatio,
        };
      });
      expect(image.connected).toBe(true);
      expect(image.width).toBeGreaterThan(0);
      expect(image.dpr).toBe(1.5);
      expect(image.source).toBeGreaterThanOrEqual(image.width * image.dpr);
      if (!mobile) expect(image.source).toBeLessThanOrEqual(960);
    }).toPass({ timeout: 5000 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
});

test("rechecks the same library entry on a second Back after Forward", async ({
  page,
}) => {
  const path = "/works?query=video&page=2";
  await page.goto(path);
  await expect(
    page.locator('select[name="category"] option[value="brand"]:not([hidden])'),
  ).toBeAttached({ timeout: 45000 });
  const tile = page.getByTestId("public-album-grid").getByRole("link").first();
  await tile.press("Enter");
  await expect(page).toHaveURL(/\/works\/video-chao-mung-tinh-hoa-viet$/);
  let checks = 0;
  await page.route("**/api/v1/public/works?*", async (route) => {
    checks++;
    if (checks === 1) return route.continue();
    await route.fulfill({
      json: {
        success: true,
        data: [],
        meta: { page: 2, pageSize: 12, total: 12 },
      },
    });
  });
  await page.goBack();
  await expect(page).toHaveURL(path);
  await expect(tile).toBeFocused();
  expect(checks).toBe(1);
  await page.goForward();
  await expect(page).toHaveURL(/\/works\/video-chao-mung-tinh-hoa-viet$/);
  await page.goBack();
  await expect(page).toHaveURL(path);
  await expect(page.getByRole("link", { name: "Về trang đầu" })).toBeVisible({
    timeout: 5000,
  });
  await expect(tile).toHaveCount(0);
  expect(checks).toBe(2);
});

test("reloads a filtered catalog on a full history traversal without a tile click", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const path = "/works?query=video&page=2";
  await page.goto(path);
  const grid = page.getByTestId("public-album-grid");
  await expect(grid).toBeVisible();
  await page.goto("/offline");
  let checks = 0;
  await page.route("**/api/v1/public/works?*", (route) => {
    checks++;
    return route.fulfill({
      json: {
        success: true,
        data: [],
        meta: { page: 2, pageSize: 12, total: 12 },
      },
    });
  });
  await page.goBack();
  await expect(page).toHaveURL(path);
  await expect(page.getByRole("link", { name: "Về trang đầu" })).toBeVisible();
  await expect(grid).toHaveCount(0);
  expect(checks).toBe(1);
  expect(errors).toEqual([]);
});

test("simulated persisted page waits for reconnection without showing old cards", async ({
  page,
  context,
}) => {
  await page.goto("/works?query=video&page=2");
  await expect(
    page.locator('select[name="category"] option[value="brand"]:not([hidden])'),
  ).toBeAttached({ timeout: 45000 });
  const grid = page.getByTestId("public-album-grid");
  await expect(grid).toBeVisible();
  let checks = 0;
  await page.route("**/api/v1/public/works?*", (route) => {
    checks++;
    return route.fulfill({
      json: {
        success: true,
        data: [],
        meta: { page: 2, pageSize: 12, total: 12 },
      },
    });
  });
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pagehide", { persisted: true }),
    ),
  );
  await expect(grid).toHaveCount(0);
  try {
    await context.setOffline(true);
    await page.waitForFunction(() => !navigator.onLine);
    await page.evaluate(() =>
      window.dispatchEvent(
        new PageTransitionEvent("pageshow", { persisted: true }),
      ),
    );
    await expect(page.getByText(/Chưa có kết nối/)).toBeVisible();
    await expect(grid).toHaveCount(0);
    expect(checks).toBe(0);
  } finally {
    await context.setOffline(false);
  }
  await expect(page.getByRole("link", { name: "Về trang đầu" })).toBeVisible();
  await expect(grid).toHaveCount(0);
  expect(checks).toBe(1);
});

test("abandons a slow Back request and checks the same page again on return", async ({
  page,
}) => {
  const path = "/works?query=video&page=2";
  await page.goto(path);
  await expect(
    page.locator('select[name="category"] option[value="brand"]:not([hidden])'),
  ).toBeAttached({ timeout: 45000 });
  const grid = page.getByTestId("public-album-grid");
  await grid.getByRole("link").first().press("Enter");
  const detail = /\/works\/video-chao-mung-tinh-hoa-viet$/;
  await expect(page).toHaveURL(detail);
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let checks = 0;
  await page.route("**/api/v1/public/works?*", async (route) => {
    if (++checks === 1) {
      await pending;
      return route.continue();
    }
    return route.fulfill({
      json: {
        success: true,
        data: [],
        meta: { page: 2, pageSize: 12, total: 12 },
      },
    });
  });
  try {
    const started = page.waitForRequest("**/api/v1/public/works?*");
    await page.goBack();
    await started;
    await expect(grid).toHaveCount(0);
    await page.goForward();
    await expect(page).toHaveURL(detail);
    await page.goBack();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("link", { name: "Về trang đầu" })).toBeVisible({
      timeout: 6000,
    });
    expect(checks).toBe(2);
  } finally {
    release();
  }
  await expect(grid).toHaveCount(0);
});

test("Enter searches the edited keyword instead of opening the previous suggestion", async ({
  page,
}) => {
  await page.goto("/works");
  await expect(
    page.locator('select[name="category"] option[value="brand"]:not([hidden])'),
  ).toBeAttached({ timeout: 45000 });
  const input = page.locator('input[placeholder="Tìm đề cử"][name="query"]');
  await input.fill("video");
  await expect(page.getByRole("option", { name: /Video chào/ })).toBeVisible();
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", /.+/);
  await input.fill("gốm");
  await expect(input).not.toHaveAttribute("aria-activedescendant", /.+/);
  await input.press("Enter");
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/works" && url.searchParams.get("query") === "gốm",
  );
  await expect(input).toHaveValue("gốm");
});

for (const outcome of ["present", "removed"]) {
  test(
    "retries a failed filtered Back and restores focus when the work is " +
      outcome,
    async ({ page }) => {
      await page.emulateMedia({
        colorScheme: outcome === "present" ? "light" : "dark",
      });
      const path = "/works?query=video&category=brand&sort=popular&page=2";
      await page.goto(path);
      await expect(
        page.locator(
          'select[name="category"] option[value="brand"]:not([hidden])',
        ),
      ).toBeAttached({ timeout: 45000 });
      const grid = page.getByTestId("public-album-grid");
      const tile = grid.getByRole("link").first();
      await tile
        .locator("img")
        .first()
        .evaluate((img: HTMLImageElement) => img.decode());
      await tile.press("Enter");
      await expect(page).toHaveURL(/\/works\/video-chao-mung-tinh-hoa-viet$/);
      const resume = Promise.withResolvers<void>();
      const calls: string[] = [];
      await page.route("**/api/v1/public/works?*", async (route) => {
        calls.push(route.request().url());
        if (calls.length === 1)
          return route.fulfill({
            status: 408,
            json: {
              success: false,
              error: { code: "REQUEST_TIMEOUT", message: "timeout" },
            },
          });
        await resume.promise;
        if (outcome === "present") return route.continue();
        return route.fulfill({
          json: {
            success: true,
            data: [],
            meta: { page: 2, pageSize: 12, total: 12 },
          },
        });
      });
      try {
        await page.goBack();
        await expect(page).toHaveURL(path);
        const retry = page.getByRole("button", { name: "Thử lại" });
        await expect(retry).toBeFocused();
        await expect(retry).toBeInViewport();
        await expect(
          page.getByRole("alert").filter({ has: retry }),
        ).toContainText("Chưa thể tải danh sách đề cử");
        const report = await new AxeBuilder({ page })
          .include('.public-library-page [role="alert"]')
          .withRules(["color-contrast"])
          .analyze();
        expect(report.violations).toEqual([]);
        expect(report.passes.some((rule) => rule.id === "color-contrast")).toBe(
          true,
        );
        await expect(grid).toHaveCount(0);
        await page.keyboard.press("Enter");
        await expect(
          page.getByRole("status", { name: "Đang tải danh sách đề cử" }),
        ).toBeVisible();
        await expect(retry).toHaveCount(0);
        await expect(grid).toHaveCount(0);
      } finally {
        resume.resolve();
      }
      if (outcome === "present") {
        await expect(tile).toBeFocused();
        await expect(tile).toBeInViewport();
      } else {
        await expect(
          page.getByRole("heading", { name: "Kết quả phù hợp" }),
        ).toBeFocused();
        await expect(
          page.getByRole("link", { name: "Về trang đầu" }),
        ).toBeVisible();
        await expect(grid).toHaveCount(0);
      }
      await expect(page).toHaveURL(path);
      await expect(page.getByLabel("Sắp xếp")).toHaveValue("popular");
      await expect(page.locator('select[name="category"]')).toHaveValue(
        "brand",
      );
      expect(calls).toHaveLength(2);
      expect(calls[0]).toBe(calls[1]);
    },
  );
}

for (const scenario of ["featured", "grid", "removed"]) {
  test(
    "retries only the unavailable featured section on Back from " + scenario,
    async ({ page }) => {
      await page.emulateMedia({
        colorScheme: scenario === "grid" ? "dark" : "light",
      });
      await page.goto("/works");
      await expect(
        page.locator(
          'select[name="category"] option[value="brand"]:not([hidden])',
        ),
      ).toBeAttached({ timeout: 45000 });
      const grid = page
        .getByTestId("public-album-grid")
        .getByRole("link")
        .first();
      const featured = page
        .getByTestId("catalog-featured")
        .getByRole("link")
        .first();
      await expect(featured).toHaveAttribute(
        "href",
        (await grid.getAttribute("href")) ?? "",
      );
      const origin = scenario === "grid" ? grid : featured;
      await origin.press("Enter");
      await expect(page).toHaveURL(/\/works\/video-chao-mung-tinh-hoa-viet$/);
      const resume = Promise.withResolvers<void>();
      let lists = 0,
        banners = 0;
      await page.route("**/api/v1/public/works?*", (route) => {
        lists++;
        return route.continue();
      });
      await page.route("**/api/v1/public/works/featured?*", async (route) => {
        if (++banners === 1)
          return route.fulfill({
            status: 408,
            json: {
              success: false,
              error: { code: "REQUEST_TIMEOUT", message: "timeout" },
            },
          });
        await resume.promise;
        if (scenario === "removed")
          return route.fulfill({ json: { success: true, data: [] } });
        return route.continue();
      });
      try {
        await page.goBack();
        const retry = page.getByRole("button", {
          name: "Thử lại phần nổi bật",
        });
        await expect(retry).toBeVisible();
        await expect(featured).toHaveCount(0);
        await expect(grid).toBeVisible();
        await expect(scenario === "grid" ? grid : retry).toBeFocused();
        const report = await new AxeBuilder({ page })
          .include('.public-library-page [role="alert"]')
          .withRules(["color-contrast"])
          .analyze();
        expect(report.violations).toEqual([]);
        await retry.press("Enter");
        await expect(
          page.getByRole("status", { name: "Đang tải tác phẩm nổi bật" }),
        ).toBeVisible();
        await expect(featured).toHaveCount(0);
        await expect(grid).toBeVisible();
      } finally {
        resume.resolve();
      }
      if (scenario === "featured") {
        await expect(featured).toBeFocused();
        await expect(featured).toBeInViewport();
      } else if (scenario === "grid") {
        await expect(
          page.getByRole("heading", { name: "Tác phẩm nổi bật" }),
        ).toBeFocused();
      } else {
        await expect(page.locator("#catalog-results-heading")).toBeFocused();
        await expect(featured).toHaveCount(0);
      }
      await expect(page).toHaveURL("/works");
      await expect(grid).toBeVisible();
      expect([lists, banners]).toEqual([1, 2]);
    },
  );
}

test("Back to a warm filter hides revoked cards through timeout and retry", async ({
  page,
}) => {
  const path = "/works?query=video&category=brand&sort=popular";
  await page.goto(path);
  await expect(
    page.locator('select[name="category"] option[value="brand"]:not([hidden])'),
  ).toBeAttached({ timeout: 45000 });
  const cards = page.getByTestId("public-album-grid").getByRole("article");
  await expect(cards.first()).toBeVisible();
  await page.getByRole("link", { name: "Bỏ danh mục Thương hiệu" }).click();
  await expect(page).toHaveURL(/query=video&sort=popular/);
  await expect(cards.first()).toBeVisible();

  const resume = Promise.withResolvers<void>();
  let reads = 0;
  await page.route("**/api/v1/public/works?*", async (route) => {
    const url = new URL(route.request().url());
    if (url.searchParams.get("category") !== "brand") return route.continue();
    if (++reads === 1) {
      await resume.promise;
      return route.fulfill({
        status: 408,
        json: {
          success: false,
          error: { code: "REQUEST_TIMEOUT", message: "timeout" },
        },
      });
    }
    return route.fulfill({
      json: {
        success: true,
        data: [],
        meta: { page: 1, pageSize: 12, total: 0 },
      },
    });
  });
  try {
    await page.goBack();
    await expect.poll(() => reads).toBe(1);
    await expect(cards).toHaveCount(0);
    await expect(
      page.getByRole("status", { name: "Đang tải danh sách đề cử" }),
    ).toBeVisible();
  } finally {
    resume.resolve();
  }
  const retry = page.getByRole("button", { name: "Thử lại", exact: true });
  await expect(retry).toBeVisible();
  await expect(cards).toHaveCount(0);
  await retry.click();
  await expect(page.getByText("Chưa tìm thấy đề cử phù hợp")).toBeVisible();
  await expect(cards).toHaveCount(0);
  expect(reads).toBe(2);
});

test.describe("server-rendered library", () => {
  test.use({ javaScriptEnabled: false });
  test("includes the filtered album and links in the raw HTML", async ({
    page,
  }) => {
    const response = await page.goto(
      "/works?query=video&category=brand&sort=popular&page=2",
    );
    expect(response?.status()).toBe(200);
    // Next streams markup into a hidden boundary. This checks the DOM only.
    const links = page.getByTestId("public-album-grid").locator("a");
    await expect(links).toHaveCount(1);
    await expect(links.first()).toHaveAttribute(
      "href",
      "/works/video-chao-mung-tinh-hoa-viet",
    );
    await expect(
      page.locator('nav[aria-label="Phân trang đề cử"] a'),
    ).toHaveAttribute("href", /category=brand/);
  });
});

test("paginates the streamed album before React hydrates", async ({ page }) => {
  // Allow the inline stream to reveal the server output without loading app bundles.
  await page.route("**/_next/static/**/*.js*", (route) => route.abort());
  const path =
    "/works?query=video&category=brand&tag=featured&sort=popular&page=2";
  const response = await page.goto(path);
  expect(response?.status()).toBe(200);
  await expect(page.getByTestId("catalog-featured")).toHaveCount(0);
  const cards = page.getByTestId("public-album-grid").getByRole("link");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute(
    "href",
    "/works/video-chao-mung-tinh-hoa-viet",
  );
  await expect(page.getByLabel("Tìm đề cử", { exact: true })).toHaveValue(
    "video",
  );
  await expect(page.getByLabel("Sắp xếp")).toHaveValue("popular");
  const filterValues = await page
    .locator('select[name="category"]')
    .evaluate((el: HTMLSelectElement) =>
      Object.fromEntries(new FormData(el.form!)),
    );
  expect(filterValues).toMatchObject({
    category: "brand",
    tag: "featured",
    sort: "popular",
    query: "video",
  });
  const previous = page.getByRole("link", { name: "Trang trước" });
  await expect(previous).toBeVisible();
  await previous.click();
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/works" &&
      url.searchParams.get("category") === "brand" &&
      url.searchParams.get("tag") === "featured" &&
      url.searchParams.get("query") === "video" &&
      url.searchParams.get("sort") === "popular" &&
      !url.searchParams.has("page"),
  );
  await expect(
    page.getByTestId("public-album-grid").getByRole("article"),
  ).toHaveCount(12);
  await expect(
    page.locator('select[name="category"] option[value="brand"]:not([hidden])'),
  ).toHaveCount(0);
});

for (const age of [0, 40, 70]) {
  test(
    "rechecks only expired sections after " + age + " seconds before hydration",
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (
          message.type() === "error" &&
          /hydrat|server rendered/i.test(message.text())
        )
          errors.push(message.text());
      });
      const scripts = Promise.withResolvers<void>();
      const responses = Promise.withResolvers<void>();
      const reads = { album: 0, featured: 0 };
      await page.route("**/_next/static/**/*.js*", async (route) => {
        await scripts.promise;
        await route.continue();
      });
      await page.route("**/api/v1/public/works**", async (route) => {
        const featured = new URL(route.request().url()).pathname.endsWith(
          "/featured",
        );
        reads[featured ? "featured" : "album"]++;
        await responses.promise;
        await route.fulfill({
          json: featured
            ? { success: true, data: [] }
            : {
                success: true,
                data: [],
                meta: { page: 1, pageSize: 12, total: 0 },
              },
        });
      });
      const album = page.getByTestId("public-album-grid");
      const banner = page.getByTestId("catalog-featured");
      const category = page.locator(
        'select[name="category"] option[value="brand"]:not([hidden])',
      );
      try {
        await page.goto("/works", { waitUntil: "commit" });
        await expect(album.getByRole("link").first()).toBeVisible({
          timeout: 45000,
        });
        await expect(banner.getByRole("link").first()).toBeVisible();
        await expect(category).toHaveCount(0);
        if (age)
          await page.clock.setFixedTime(new Date(Date.now() + age * 1000));
        scripts.resolve();
        await expect(category).toBeAttached({ timeout: 45000 });
        const expected = {
          album: Number(age >= 60),
          featured: Number(age >= 30),
        };
        await expect.poll(() => ({ ...reads })).toEqual(expected);
        await expect(album).toHaveCount(1 - expected.album);
        await expect(banner).toHaveCount(1 - expected.featured);
        if (expected.album)
          await expect(
            page.getByRole("status", { name: "Đang tải danh sách đề cử" }),
          ).toBeVisible();
        if (expected.featured)
          await expect(
            page.getByRole("status", { name: "Đang tải tác phẩm nổi bật" }),
          ).toBeVisible();
      } finally {
        scripts.resolve();
        responses.resolve();
      }
      await expect(
        page.getByRole("status", {
          name: /Đang tải (tác phẩm nổi bật|danh sách đề cử)/,
        }),
      ).toHaveCount(0);
      if (age >= 60)
        await expect(
          page.getByText("Chưa có tác phẩm nào được công bố"),
        ).toBeVisible();
      await expect(album).toHaveCount(age >= 60 ? 0 : 1);
      await expect(banner).toHaveCount(age >= 30 ? 0 : 1);
      await expect(page).toHaveURL("/works");
      expect(errors).toEqual([]);
    },
  );
}

for (const field of ["category", "tag"] as const) {
  test(
    "preserves edits to " + field + " while its options load",
    async ({ page }, testInfo) => {
      const mobile = testInfo.project.name === "mobile-chrome";
      const path =
        "/works?query=video&category=brand&tag=featured&sort=popular&page=2";
      const endpoint = field === "category" ? "categories" : "tags";
      const original = field === "category" ? "brand" : "featured";
      const release = Promise.withResolvers<void>();
      let reads = 0;
      await page.route("**/api/v1/public/" + endpoint, async (route) => {
        reads++;
        await release.promise;
        await route.continue();
      });
      const sheet = page.getByRole("dialog");
      const open = page.locator("#catalog-search button[type=button]").last();
      const filter = page
        .locator("form:visible")
        .filter({ has: page.locator('select[name="category"]') });
      const select = filter.locator('select[name="' + field + '"]');
      try {
        await page.goto(path, { waitUntil: "domcontentloaded" });
        await expect.poll(() => reads, { timeout: 45000 }).toBe(1);
        if (mobile) {
          await open.click();
          await expect(sheet).toBeVisible();
        }
        await expect(select).toHaveValue(original);
        await select.selectOption("");
        await select.focus();
        await expect(select).toBeFocused();
      } finally {
        release.resolve();
      }
      await expect(
        select.locator('option[value="' + original + '"]:not([hidden])'),
      ).toBeAttached();
      await expect(select).toHaveValue("");
      await expect(select).toBeFocused();
      await expect(page).toHaveURL(path);
      expect(reads).toBe(1);
      if (mobile) {
        await page.keyboard.press("Escape");
        await expect(sheet).toHaveCount(0);
        await expect(open).toBeFocused();
        await open.click();
        await expect(select).toHaveValue(original);
        await select.selectOption("");
      }
      await filter.getByRole("button", { name: "Áp dụng bộ lọc" }).click();
      await expect(page).toHaveURL((url) => {
        const params = url.searchParams;
        return (
          url.pathname === "/works" &&
          params.get("query") === "video" &&
          params.get("sort") === "popular" &&
          params.get("category") === (field === "category" ? "" : "brand") &&
          params.get("tag") === (field === "tag" ? "" : "featured") &&
          !params.has("page")
        );
      });
    },
  );
}

test("keeps a category cleared in the streamed form before hydration", async ({
  page,
}, testInfo) => {
  if (testInfo.project.name === "mobile-chrome")
    await page.setViewportSize({ width: 1100, height: 768 });
  const scripts = Promise.withResolvers<void>();
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await scripts.promise;
    await route.continue();
  });
  const category = page.locator('select[name="category"]');
  const tag = page.locator('select[name="tag"]');
  try {
    await page.goto("/works?category=brand&tag=featured", {
      waitUntil: "commit",
    });
    await expect(category).toBeVisible();
    await expect(category).toHaveValue("brand");
    await category.selectOption("");
  } finally {
    scripts.resolve();
  }
  await expect(
    category.locator('option[value="brand"]:not([hidden])'),
  ).toBeAttached();
  await expect(
    tag.locator('option[value="featured"]:not([hidden])'),
  ).toBeAttached();
  await expect(category).toHaveValue("");
  await expect(tag).toHaveValue("featured");
});

test("unlocks the catalog when the filter sheet switches to the sidebar", async ({
  page,
}) => {
  const path = "/works?query=video&category=brand&sort=popular&page=2";
  await page.setViewportSize({ width: 390, height: 768 });
  await page.goto(path);
  const trigger = page.locator("#catalog-search button[type=button]").last();
  const sheet = page.getByRole("dialog", { includeHidden: true });
  const overflow = () =>
    page.locator("body").evaluate((body) => body.style.overflow);
  const initial = await overflow();
  await trigger.click();
  await expect(sheet).toBeVisible();
  await expect.poll(overflow).toBe("hidden");
  await sheet.locator('select[name="category"]').selectOption("");
  await page.setViewportSize({ width: 1023, height: 768 });
  await expect(sheet).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect.poll(overflow).toBe(initial);
  await expect(sheet).toHaveCount(0);
  const category = page.locator('select[name="category"]:visible');
  await expect(category).toBeFocused();
  await expect(category).toHaveValue("brand");
  await page.keyboard.press("Tab");
  await expect(page.locator('select[name="tag"]:visible')).toBeFocused();
  await page.setViewportSize({ width: 390, height: 768 });
  await expect(trigger).toBeVisible();
  await expect(sheet).toHaveCount(0);
  await trigger.click();
  await expect(category).toHaveValue("brand");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect.poll(overflow).toBe(initial);
  await expect(page).toHaveURL(path);
});

test("dismisses a filter draft on Back and Forward between catalog URLs", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === "mobile-chrome" ? 390 : 768,
    height: 844,
  });
  const filtered = "/works?query=video&category=brand&sort=popular";
  const unfiltered = "/works?query=video&sort=popular";
  await page.goto(filtered);
  const trigger = page.locator("#catalog-search button[type=button]").last();
  const sheet = page.getByRole("dialog");
  const overflow = () =>
    page.locator("body").evaluate((body) => body.style.overflow);
  const initial = await overflow();
  const chip = page.getByRole("link", { name: /^Bỏ danh mục/ });
  await expect(chip).toHaveAttribute("href", unfiltered);
  await chip.click();
  await expect(page).toHaveURL(unfiltered);
  await expect(trigger).toHaveAccessibleName("Bộ lọc (1)");
  for (const back of [true, false]) {
    await trigger.click();
    await expect(sheet).toBeVisible();
    await sheet.locator('input[name="publishedFrom"]').fill("2026-01-01");
    await expect.poll(overflow).toBe("hidden");
    if (back) await page.goBack();
    else await page.goForward();
    await expect(page).toHaveURL(back ? filtered : unfiltered);
    await expect(trigger).toHaveAccessibleName(
      back ? "Bộ lọc (2)" : "Bộ lọc (1)",
    );
    await expect(sheet).toHaveCount(0);
    await expect.poll(overflow).toBe(initial);
    await expect(trigger).toBeFocused();
    await expect(trigger).toBeInViewport();
    await page.mouse.wheel(0, 120);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await trigger.click();
    await expect(sheet.locator('select[name="category"]')).toHaveValue(
      back ? "brand" : "",
    );
    await expect(sheet.locator('input[name="publishedFrom"]')).toHaveValue("");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await page.goBack();
  await expect(page).toHaveURL(filtered);
  await expect(trigger).toHaveAccessibleName("Bộ lọc (2)");
  await expect(sheet).toHaveCount(0);
});
