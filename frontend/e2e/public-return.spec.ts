import { expect, test, type Page } from "@playwright/test";

test.use({
  launchOptions: { ignoreDefaultArgs: ["--disable-back-forward-cache"] },
});

async function allowFixtureRestore(
  page: Page,
  path: string,
  staleSelector: string,
) {
  test.skip(
    process.env.E2E_EXTERNAL_SERVERS !== "1",
    "BFCache needs a standalone build without the development WebSocket.",
  );
  // The real no-store response can force a reload. Make only this
  // synthetic document eligible, keeping all API headers untouched.
  await page.route(path, async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), "cache-control": "private, no-cache" },
    });
  });
  // Observe the restored DOM before React can process the pageshow event.
  await page.addInitScript((selector) => {
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted || !event.isTrusted) return;
      document.body.dataset.restoredState = document.querySelector(selector)
        ? "stale"
        : "clear";
    });
  }, staleSelector);
}

async function returnToPage(page: Page, restore: boolean) {
  await page.goBack({ waitUntil: "commit" });
  if (restore) {
    await expect(page.locator("body")).toHaveAttribute(
      "data-restored-state",
      "clear",
    );
  }
}

test.describe("verification after revocation", () => {
  for (const scenario of ["offline", "Back", "BFCache"] as const) {
    test(`discards the previous certificate and history on ${scenario}`, async ({
      page,
      context,
    }) => {
      const restore = scenario === "BFCache";
      if (restore) {
        await allowFixtureRestore(
          page,
          "/verify/demo-token",
          ".digital-certificate, .verification-panel [aria-live] h2",
        );
      }

      const valid = page.getByRole("heading", {
        name: "Bằng xác lập đang có hiệu lực",
      });
      const history = page
        .getByRole("listitem")
        .filter({ hasText: "Phiên bản 1" });
      const certificate = page.locator(".digital-certificate");
      const response = await page.goto("/verify/demo-token");
      if (scenario === "Back") {
        expect(response?.headers()["cache-control"]).toContain("no-store");
      }
      await expect(valid).toBeVisible();
      await expect(history).toContainText("Đang có hiệu lực");
      await expect(certificate).toBeVisible();

      if (scenario === "offline") {
        await context.setOffline(true);
        await expect(page.getByText(/Chưa có kết nối/)).toBeVisible();
        await expect(valid).toHaveCount(0);
        await expect(history).toHaveCount(0);
        await expect(certificate).toHaveCount(0);
      } else {
        await page.goto("/favicon-logo.png");
      }

      const resume = Promise.withResolvers<void>();
      await page.route("**/api/v1/verify/demo-token", async (route) => {
        await resume.promise;
        const response = await route.fetch();
        const json = await response.json();
        json.data.status = "REVOKED";
        await route.fulfill({ response, json });
      });
      await page.route(
        "**/api/v1/verify/certificate/*/versions",
        async (route) => {
          const response = await route.fetch();
          const json = await response.json();
          json.data[0].status = "REVOKED";
          await route.fulfill({ response, json });
        },
      );

      try {
        if (scenario === "offline") await context.setOffline(false);
        else await returnToPage(page, restore);
        await expect(page.getByText("Đang kiểm tra…")).toBeVisible();
        await expect(valid).toHaveCount(0);
        await expect(history).toHaveCount(0);
        await expect(certificate).toHaveCount(0);
      } finally {
        resume.resolve();
      }
      await expect(
        page.getByRole("heading", { name: "Bằng xác lập đã được thu hồi" }),
      ).toBeVisible();
      await expect(history).toContainText("Đã thu hồi");
      await expect(valid).toHaveCount(0);
    });
  }
});

for (const scenario of ["offline", "BFCache"] as const) {
  test(`${scenario} masks both catalog sections until the fresh results arrive`, async ({
    page,
    context,
  }) => {
    if (scenario === "BFCache") {
      await allowFixtureRestore(
        page,
        "/works",
        '[data-testid="public-album-grid"] a, [data-testid="catalog-featured"] a',
      );
    }
    await page.goto("/works");
    const grid = page.getByTestId("public-album-grid");
    const featured = page.getByTestId("catalog-featured");
    await expect(grid.getByRole("link").first()).toBeVisible();
    await expect(featured.getByRole("link").first()).toBeVisible();
    await expect(
      page.locator(
        'select[name="category"] option[value="brand"]:not([hidden])',
      ),
    ).toBeAttached();
    if (scenario === "offline") {
      await context.setOffline(true);
      await expect(page.getByText(/Chưa có kết nối/)).toBeVisible();
      await expect(grid).toHaveCount(0);
      await expect(featured).toHaveCount(0);
    } else await page.goto("/favicon-logo.png");

    const resume = Promise.withResolvers<void>();
    let lists = 0,
      banners = 0;
    await page.route("**/api/v1/public/works?*", async (route) => {
      lists++;
      await resume.promise;
      await route.fulfill({
        json: {
          success: true,
          data: [],
          meta: { page: 1, pageSize: 12, total: 0 },
        },
      });
    });
    await page.route("**/api/v1/public/works/featured?*", async (route) => {
      banners++;
      await resume.promise;
      await route.fulfill({ json: { success: true, data: [] } });
    });
    try {
      if (scenario === "offline") await context.setOffline(false);
      else await returnToPage(page, true);
      await expect.poll(() => [lists, banners]).toEqual([1, 1]);
      await expect(grid).toHaveCount(0);
      await expect(featured).toHaveCount(0);
    } finally {
      resume.resolve();
    }
    await expect(
      page.getByText("Chưa có tác phẩm nào được công bố"),
    ).toBeVisible();
    await expect(featured).toHaveCount(0);
    expect([lists, banners]).toEqual([1, 1]);
  });
}

for (const scenario of ["offline", "BFCache"] as const) {
  test(`${scenario} hides the work while a delayed 404 is pending`, async ({
    page,
    context,
  }) => {
    const path = "/works/video-chao-mung-tinh-hoa-viet";
    const title = /Video chào mừng thương hiệu/;
    const article = page.locator("article.public-theme-surface");
    if (scenario === "BFCache") {
      await allowFixtureRestore(page, path, "article.public-theme-surface");
    }
    const viewPath = `/api/v1/public${path}/engagement/views`;
    let views = 0;
    page.on("request", (request) => {
      if (
        new URL(request.url()).pathname === viewPath &&
        request.method() === "POST"
      )
        views++;
    });
    const loaded = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === `/api/v1/public${path}`,
    );
    await page.goto(path);
    await loaded;
    await expect(
      page.getByRole("heading", { name: title, level: 1 }),
    ).toBeVisible();
    await expect.poll(() => views).toBe(1);
    if (scenario === "offline") {
      await context.setOffline(true);
      await expect(page.getByText(/Chưa có kết nối/)).toBeVisible();
      await expect(article).toHaveCount(0);
      await expect(page).not.toHaveTitle(title);
    } else {
      await page.goto("/favicon-logo.png");
    }

    const resume = Promise.withResolvers<void>();
    let reads = 0;
    await page.route(`**/api/v1/public${path}`, async (route) => {
      reads++;
      await resume.promise;
      await route.fulfill({
        status: 404,
        json: {
          success: false,
          error: { code: "PUBLIC_WORK_NOT_FOUND", message: "hidden" },
        },
      });
    });
    try {
      if (scenario === "offline") await context.setOffline(false);
      else await returnToPage(page, true);
      await expect.poll(() => reads).toBe(1);
      await expect(article).toHaveCount(0);
      await expect(page).not.toHaveTitle(title);
    } finally {
      resume.resolve();
    }
    await expect(
      page.getByRole("heading", { name: "Tác phẩm không còn công khai" }),
    ).toBeVisible();
    await expect(article).toHaveCount(0);
    await expect(page).not.toHaveTitle(title);
    expect(reads).toBe(1);
    expect(views).toBe(1);
  });
}
