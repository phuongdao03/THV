import { expect, type Page } from "@playwright/test";

export async function expectActiveWorker(tabs: Page[], script: string) {
  for (const tab of tabs) {
    await expect
      .poll(() =>
        tab.evaluate(() => {
          const worker = navigator.serviceWorker.controller;
          return worker?.state === "activated" ? worker.scriptURL : null;
        }),
      )
      .toBe(new URL(script, tab.url()).href);
  }
}

// A distinct URL runs install/activate without a second application build.
export async function updateWorker(page: Page, ...others: Page[]) {
  const tabs = [page, ...others];
  await expectActiveWorker(tabs, "/sw.js");
  const times = () =>
    Promise.all(tabs.map((tab) => tab.evaluate(() => performance.timeOrigin)));
  const before = await times();
  const script = "/sw.js?test=update";
  await page.evaluate(async (url) => {
    await navigator.serviceWorker.register(url, { scope: "/" });
  }, script);
  await expectActiveWorker(tabs, script);
  expect(await times()).toEqual(before);
}

// Only return a boolean to avoid putting private URLs into test reports.
export async function expectOfflineShellOnly(page: Page) {
  const safe = await page.evaluate(async () => {
    const names = await caches.keys();
    const entries = await Promise.all(
      names.map(async (name) => (await caches.open(name)).keys()),
    );
    const keys = entries.flat();
    return (
      keys.length === 1 &&
      keys[0]?.url === new URL("/offline", location.origin).href
    );
  });
  expect(safe).toBe(true);
}
