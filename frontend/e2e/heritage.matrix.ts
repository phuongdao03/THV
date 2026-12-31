import { expect, test } from "@playwright/test";
import { expectDocumentToFit } from "./responsive-layout";

const screens = {
  home: "Tinh Hoa Việt",
  works: "Khám phá",
  detail: "Gốm Bát Tràng",
  community: "Cộng đồng",
  saved: "Cộng đồng",
  profile: "Góc gốm",
  workspace: "Hồ sơ của tôi",
  form: "Hồ sơ đề cử",
  wallet: "Ví của tôi",
  review: "Thẩm định",
};

for (const [screen, title] of Object.entries(screens)) {
  for (const scheme of ["light", "dark"] as const) {
    test(`${screen} · ${scheme}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.name));
      page.on("console", (msg) => {
        if (msg.type() === "error")
          errors.push(msg.text().split("\n")[0]!.slice(0, 100));
      });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(`/ui-preview?pilot=${screen}`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
      await expect(
        page.getByRole("button", { name: "Theo thiết bị" }),
      ).toBeEnabled();
      await expect(page.locator("main h1")).toHaveText(title);
      if (screen === "saved")
        await expect(page.getByRole("status")).toHaveText(
          "Bạn chưa lưu bài nào.",
        );
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({
          width,
          height: width === 390 ? 844 : width === 768 ? 1024 : 960,
        });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            Array.from(document.images, async (image) => {
              image.loading = "eager";
              await image.decode();
            }),
          );
        });
        await expectDocumentToFit(page, `${screen} ${width}`);
        await expect(
          page.locator("header nav a[aria-current=page]"),
        ).toHaveCount(1);
        await expect(page).toHaveScreenshot(
          `${screen}-${width}-${scheme}.png`,
          { fullPage: true, animations: "disabled" },
        );
      }
      expect(errors).toEqual([]);
    });
  }
}
