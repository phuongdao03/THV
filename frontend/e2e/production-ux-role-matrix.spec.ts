import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

import { selectPublicTheme } from "./public-theme";
import { selectWorkspaceTheme } from "./workspace-theme";

const widths = [360, 390, 430, 768, 1024, 1440, 1920] as const;
// Two local runs peaked at 26 entries. Allow six more for dev-server variance.
const primaryShellResourceBudget = 32;
const personas = [
  { name: "guest", cookie: null, path: "/", workspace: false },
  {
    name: "viewer",
    cookie: "public",
    path: "/workspace",
    heading: "Chào mừng bạn đến Tinh Hoa Việt",
    workspace: true,
  },
  {
    name: "user",
    cookie: "applicant",
    path: "/workspace",
    heading: "Việc cần làm",
    workspace: true,
  },
  {
    name: "data manager",
    cookie: "data-manager",
    path: "/data-manager",
    heading: "Hồ sơ đề cử lịch sử",
    workspace: true,
  },
  {
    name: "moderator",
    cookie: "reviewer",
    path: "/workspace",
    heading: "Hồ sơ chờ thẩm định",
    workspace: true,
  },
  {
    name: "super admin",
    cookie: "super-admin",
    path: "/admin/dashboard",
    workspace: true,
  },
] as const;

async function authenticate(
  context: BrowserContext,
  persona: (typeof personas)[number],
) {
  if (!persona.cookie) return;
  await context.addCookies([
    {
      name: "cns_access",
      value:
        persona.cookie === "super-admin"
          ? "e2e-super-admin-access"
          : "e2e-access",
      domain: "127.0.0.1",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "cns_e2e_persona",
      value: persona.cookie,
      domain: "127.0.0.1",
      path: "/",
      sameSite: "Lax",
    },
  ]);
}

async function setTheme(page: Page, workspace: boolean, theme: "sáng" | "tối") {
  const label = `Giao diện ${theme}` as const;
  if (workspace) await selectWorkspaceTheme(page, label);
  else await selectPublicTheme(page, label);
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    theme === "sáng" ? "light" : "dark",
  );
  if (workspace) {
    await expect
      .poll(() =>
        page.locator(".dashboard-main").evaluate((element) => ({
          background: getComputedStyle(element).backgroundColor,
          color: getComputedStyle(element).color,
        })),
      )
      .toEqual(
        theme === "sáng"
          ? { background: "rgb(255, 249, 243)", color: "rgb(36, 21, 21)" }
          : { background: "rgb(26, 11, 11)", color: "rgb(255, 249, 243)" },
      );
  }
}

for (const persona of personas) {
  test(
    `${persona.name} primary shell stays within mobile/tablet/desktop viewports in both themes`,
    { tag: `@${persona.name.replaceAll(" ", "-")}` },
    async ({ context, page }, testInfo) => {
      test.skip(testInfo.project.name !== "desktop-chrome");
      test.setTimeout(180_000);
      await authenticate(context, persona);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => pageErrors.push(error.name));
      const response = await page.goto(persona.path, { waitUntil: "load" });
      expect(response?.ok()).toBe(true);
      const heading = page.getByRole("heading", {
        level: 1,
        ...("heading" in persona ? { name: persona.heading, exact: true } : {}),
      });
      await expect(heading.first()).toBeVisible();
      const timing = await page.evaluate(() => {
        const navigation = performance.getEntriesByType("navigation")[0];
        if (!(navigation instanceof PerformanceNavigationTiming))
          throw new Error("Missing navigation timing");
        const resources = performance.getEntriesByType("resource");
        const observedAtMs = Math.round(performance.now());
        // Keep aggregate timings only. Request URLs may contain private identifiers.
        const groups = {
          api: 0,
          rsc: 0,
          js: 0,
          css: 0,
          font: 0,
          image: 0,
          other: 0,
        };
        let latestApiEndMs: number | null = null;
        let jsTransferBytes = 0;
        let jsDecodedBytes = 0;
        for (const entry of resources) {
          if (!(entry instanceof PerformanceResourceTiming)) {
            groups.other++;
            continue;
          }
          const url = new URL(entry.name);
          const local = url.origin === location.origin;
          if (local && url.pathname.startsWith("/api/")) {
            groups.api++;
            latestApiEndMs = Math.max(
              latestApiEndMs ?? 0,
              Math.round(entry.responseEnd),
            );
          } else if (local && url.searchParams.has("_rsc")) {
            groups.rsc++;
          } else if (url.pathname.endsWith(".js")) {
            groups.js++;
            jsTransferBytes += entry.transferSize;
            jsDecodedBytes += entry.decodedBodySize;
          } else if (url.pathname.endsWith(".css")) groups.css++;
          else if (/\.(woff2?|ttf|otf)$/i.test(url.pathname)) groups.font++;
          else if (
            entry.initiatorType === "img" ||
            url.pathname === "/_next/image" ||
            /\.(png|webp|avif|jpe?g|svg|ico|gif)$/i.test(url.pathname)
          )
            groups.image++;
          else groups.other++;
        }
        return {
          responseMs: Math.round(
            navigation.responseStart - navigation.requestStart,
          ),
          domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
          resources: resources.length,
          observedAtMs,
          groups,
          apiResponses: groups.api,
          latestApiEndMs,
          rscResponses: groups.rsc,
          jsFiles: groups.js,
          jsTransferBytes,
          jsDecodedBytes,
        };
      });
      await testInfo.attach("navigation-timing", {
        body: JSON.stringify({
          role: persona.name,
          path: persona.path,
          timing,
        }),
        contentType: "application/json",
      });
      const counts = Object.values(timing.groups);
      expect(counts.reduce((total, count) => total + count, 0)).toBe(
        timing.resources,
      );
      expect
        .soft(
          timing.resources,
          `${persona.name} ${persona.path}: initial resource budget ${JSON.stringify(timing.groups)}`,
        )
        .toBeLessThanOrEqual(primaryShellResourceBudget);
      if (persona.cookie === "super-admin") {
        await expect(
          page.locator('section[aria-label="Chỉ số cần theo dõi"]'),
        ).toBeVisible();
        await expect(page.locator("#job-queue-title")).toBeVisible();
      }

      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        for (const theme of ["sáng", "tối"] as const) {
          await setTheme(page, persona.workspace, theme);
          expect
            .soft(
              await page.evaluate(
                () =>
                  document.documentElement.scrollWidth <= window.innerWidth + 1,
              ),
              `${persona.name} ${width}px ${theme}: horizontal overflow`,
            )
            .toBe(true);
          await expect(heading.first()).toBeVisible();
          if (width === 390 || width === 1440) {
            const audit = await new AxeBuilder({ page })
              .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
              .analyze();
            expect
              .soft(
                audit.violations.map((violation) => ({
                  id: violation.id,
                  elements: violation.nodes.slice(0, 4).map((node) => ({
                    target: node.target,
                    data: node.any[0]?.data,
                  })),
                })),
                `${persona.name} ${width}px ${theme}: WCAG violations`,
              )
              .toEqual([]);
          }
        }
      }
      expect(pageErrors).toEqual([]);
      await test.step("historical records workspace follows its role gate", async () => {
        await page.goto("/data-manager");
        if (!persona.cookie) {
          await expect(page).toHaveURL(/\/login\?/);
        } else {
          await expect(
            page.getByRole("heading", {
              level: 1,
              name:
                persona.cookie === "data-manager"
                  ? "Hồ sơ đề cử lịch sử"
                  : "Trang này chưa mở cho tài khoản của bạn",
            }),
          ).toBeVisible();
        }
      });
    },
  );
}
