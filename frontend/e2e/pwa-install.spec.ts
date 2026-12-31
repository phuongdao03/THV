import { expect, test } from "@playwright/test";
import {
  expectActiveWorker,
  expectOfflineShellOnly,
  updateWorker,
} from "./pwa-worker";

test("a tab navigating during first install can open the offline shell and reconnect", async ({
  page,
  context,
}) => {
  await page.goto("/favicon-logo.png");
  const library = await context.newPage();
  // Commit the already requested document only after clients.claim() finishes.
  // It can miss controllerchange, but the next navigation must still work.
  await library.route(
    "/works",
    async (route) => {
      const response = await route.fetch();
      await page.evaluate(async () => {
        await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      });
      await expectActiveWorker([page], "/sw.js");
      await route.fulfill({ response });
    },
    { times: 1 },
  );
  await library.goto("/works");
  const grid = library.getByTestId("public-album-grid");
  await expect(grid).toBeVisible();
  await expectOfflineShellOnly(page);
  try {
    await context.setOffline(true);
    const fallback = await library.goto("/install");
    expect(fallback?.fromServiceWorker()).toBe(true);
    await expect(
      library.getByRole("heading", { name: "Bạn đang ngoại tuyến" }),
    ).toBeVisible();
    await expect(grid).toHaveCount(0);
  } finally {
    await context.setOffline(false);
  }
  await library.goto("/works");
  await expect(grid).toBeVisible();
  await expectActiveWorker([page, library], "/sw.js");
  await expectOfflineShellOnly(library);
});

test("offline navigation ignores an older unrelated cache with the same URL", async ({
  page,
  context,
}) => {
  // Start outside the application layout to control cache creation order.
  await page.goto("/favicon-logo.png");
  await page.evaluate(async () => {
    const foreign = await caches.open("unrelated-e2e");
    await foreign.put("/offline", new Response("foreign fallback"));
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller?.state))
    .toBe("activated");
  // A global caches.match would return the wrong document here.
  expect(
    await page.evaluate(async () => (await caches.match("/offline"))?.text()),
  ).toBe("foreign fallback");
  try {
    await context.setOffline(true);
    const fallback = await page.goto("/works");
    expect(fallback?.fromServiceWorker()).toBe(true);
    await expect(
      page.getByRole("heading", { name: "Bạn đang ngoại tuyến" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Thử kết nối lại" }),
    ).toHaveAttribute("href", "/");
    await expect(page.locator("script, link[rel=stylesheet]")).toHaveCount(0);
  } finally {
    await context.setOffline(false);
  }
});

test("exposes an installable PWA shell", async ({ page, request }) => {
  const browserErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  page.on("pageerror", (error) => browserErrors.push(error.message));

  await page.goto("/");

  const headerInstallLink = page.getByRole("link", {
    name: "Cài ứng dụng",
  });
  if (await headerInstallLink.isVisible()) {
    await expect(headerInstallLink).toHaveAttribute("href", "/install");
  } else {
    await page.getByRole("button", { name: "Mở điều hướng" }).click();
    await expect(
      page
        .getByRole("dialog", { name: "Điều hướng công khai" })
        .getByRole("link", {
          name: "Cài ứng dụng",
        }),
    ).toHaveAttribute("href", "/install");
  }
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );

  const manifestResponse = await request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBe(true);
  await expect(manifestResponse.json()).resolves.toMatchObject({
    display: "standalone",
    lang: "vi",
    start_url: "/",
  });

  await expect
    .poll(() =>
      page.evaluate(async () =>
        Boolean(await navigator.serviceWorker?.getRegistration("/")),
      ),
    )
    .toBe(true);

  await page.goto("/install");
  const installGuide = page.locator(".install-guide");
  await expect(
    installGuide.getByRole("link", { name: /Xem các bước trên/ }),
  ).toBeVisible();
  const nativeInstallAction = installGuide.getByRole("button", {
    name: "Cài ứng dụng",
  });
  if (await nativeInstallAction.count()) {
    await expect(nativeInstallAction).toBeEnabled();
  }
  expect(browserErrors).toEqual([]);
});

test("a worker update keeps both tabs open and only the offline shell in the app cache", async ({
  page,
  context,
}) => {
  const verify = await context.newPage();
  const tabs = [page, verify];
  const grid = page.getByTestId("public-album-grid");
  const certificate = verify.locator(".digital-certificate");
  const valid = verify.getByRole("heading", {
    name: "Bằng xác lập đang có hiệu lực",
  });
  await page.goto("/works");
  await expect(grid).toBeVisible();
  await expectActiveWorker([page], "/sw.js");
  await verify.goto("/verify/demo-token");
  await expect(valid).toBeVisible();

  await expectActiveWorker(tabs, "/sw.js");
  await page.evaluate(async () => {
    const old = await caches.open("thv-app-shell-e2e-old");
    await old.put("/legacy", new Response("old shell"));
    await caches.open("unrelated-e2e");
  });
  await updateWorker(page, verify);
  await expect(grid).toBeVisible();
  await expect(valid).toBeVisible();
  const readCache = () =>
    page.evaluate(async () => {
      const names = await caches.keys();
      const entries = await Promise.all(
        names.map(async (name) => {
          const keys = await (await caches.open(name)).keys();
          return keys.map((request) => request.url);
        }),
      );
      return { names: names.sort(), urls: entries.flat() };
    });
  const updated = await readCache();
  expect(updated.names).toEqual([
    expect.stringMatching(/^thv-app-shell-/),
    "unrelated-e2e",
  ]);
  expect(updated.urls).toEqual([new URL("/offline", page.url()).href]);

  try {
    await context.setOffline(true);
    for (const tab of tabs)
      await expect(tab.getByText(/Chưa có kết nối/)).toBeVisible();
    await expect(grid).toHaveCount(0);
    await expect(page.getByTestId("catalog-featured")).toHaveCount(0);
    await expect(valid).toHaveCount(0);
    await expect(certificate).toHaveCount(0);
    const fallback = await verify.reload();
    expect(fallback?.fromServiceWorker()).toBe(true);
    await expect(
      verify.locator('script, link[rel="stylesheet"], link[rel="preload"]'),
    ).toHaveCount(0);
    await expect(
      verify.getByRole("heading", { name: "Bạn đang ngoại tuyến" }),
    ).toBeVisible();
    await expect(certificate).toHaveCount(0);
    await expect(valid).toHaveCount(0);
  } finally {
    await context.setOffline(false);
  }
  await expect(grid).toBeVisible();
  await verify.getByRole("link", { name: "Thử kết nối lại" }).click();
  await expect(verify).toHaveURL("/");
  // Let the reconnect navigation finish before starting another document.
  await expect(verify.getByRole("banner")).toBeVisible();
  await verify.waitForLoadState("load");
  await verify.goto("/verify/demo-token");
  await expect(valid).toBeVisible();
  expect(await readCache()).toEqual(updated);
});
