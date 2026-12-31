import { expect, test, type Locator } from "@playwright/test";

// Observe the POST before clicking. Navigation keeps its own deadline even if
// the API is slow, and reports distinguish a failed exchange from a slow page.
export async function expectAuthNavigation(
  button: Locator,
  action: "username-login" | "firebase/exchange" | "logout",
  timeout?: number,
) {
  const page = button.page();
  const url = new URL("/api/v1/auth/" + action, page.url());
  const logout = action === "logout";
  const response = page.waitForResponse(
    (res) => res.url() === url.href && res.request().method() === "POST",
    { timeout: timeout ?? 15_000 },
  );
  await Promise.all([
    test.step("POST " + url.pathname, async () => {
      expect((await response).status()).toBe(logout ? 204 : 200);
    }),
    test.step(logout ? "Return home" : "Open workspace", async () => {
      await button.click();
      await expect(page).toHaveURL(logout ? /\/$/ : /\/workspace$/, {
        timeout,
      });
    }),
  ]);
}
