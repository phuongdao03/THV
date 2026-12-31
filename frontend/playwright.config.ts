import { defineConfig, devices } from "@playwright/test";

const externalServers = process.env.E2E_EXTERNAL_SERVERS === "1";
const strictApplicationServer =
  process.env.E2E_STRICT_APPLICATION_SERVER === "1";
const previewRun = process.env.E2E_RELEASE_MODE === "preview";
const applicationPort = Number(
  process.env.E2E_APPLICATION_PORT ?? (previewRun ? 3101 : 3100),
);
const mockApiPort = Number(process.env.E2E_MOCK_PORT ?? 4010);
const applicationDistDir =
  process.env.E2E_NEXT_DIST_DIR ??
  (previewRun ? ".next-e2e-preview" : ".next-e2e");
const applicationUrl = `http://127.0.0.1:${applicationPort}`;
const previewTestName = /preview public home keeps submission closed/i;
const snapshotPlatform = process.env.E2E_SNAPSHOT_PLATFORM;
const reportDirectory = process.env.E2E_REPORT_DIRECTORY;

export default defineConfig({
  testDir: "./e2e",
  globalTeardown: "./e2e/global-teardown.mjs",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  // CI runners can transiently reset a navigation while Next compiles or
  // recovers memory. Retry once there, while keeping local runs fail-fast.
  retries: process.env.CI ? 1 : 0,
  reporter: reportDirectory
    ? [
        ["line"],
        ["html", { outputFolder: `${reportDirectory}/html`, open: "never" }],
        ["junit", { outputFile: `${reportDirectory}/junit.xml` }],
        ["json", { outputFile: `${reportDirectory}/results.json` }],
      ]
    : "line",
  // Lets maintainers regenerate a CI-platform baseline from another host.
  // CI itself keeps Playwright's native platform suffix by leaving this unset.
  snapshotPathTemplate: snapshotPlatform
    ? `{testDir}/{testFilePath}-snapshots/{arg}-{projectName}-${snapshotPlatform}{ext}`
    : undefined,
  grep: previewRun ? previewTestName : undefined,
  grepInvert: previewRun ? undefined : previewTestName,
  expect: {
    timeout: 15000,
    toHaveScreenshot: {
      // Tolerate sub-pixel font/transform rasterization while keeping the
      // visual gate strict enough to catch real layout or content changes.
      maxDiffPixelRatio: 0.001,
    },
  },
  use: {
    baseURL: applicationUrl,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: externalServers
    ? undefined
    : [
        {
          command: "node e2e/mock-auth-server.mjs",
          port: mockApiPort,
          reuseExistingServer: !process.env.CI && !strictApplicationServer,
        },
        {
          command: `node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port ${applicationPort}`,
          port: applicationPort,
          reuseExistingServer: !process.env.CI && !strictApplicationServer,
          env: {
            // Keep the Next dev indicator clear of mobile navigation.
            CI: "true",
            API_BASE_URL: `http://127.0.0.1:${mockApiPort}`,
            APP_BASE_URL: applicationUrl,
            AUTH_E2E_SHIM: "true",
            NEXT_DIST_DIR: applicationDistDir,
            NEXT_PUBLIC_RELEASE_MODE: previewRun ? "preview" : "full",
            NEXT_PUBLIC_ENABLE_PWA: "true",
            NEXT_PUBLIC_FIREBASE_API_KEY: "e2e-api-key",
            NEXT_PUBLIC_FIREBASE_APP_ID: "1:123:web:e2e",
            NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "e2e.firebaseapp.com",
            NEXT_PUBLIC_FIREBASE_PROJECT_ID: "e2e-project",
          },
        },
      ],
  projects: (previewRun
    ? ["desktop-chrome"]
    : ["desktop-chrome", "mobile-chrome"]
  ).map((name) => ({
    name,
    // Writing traces inside the app invalidates Webpack during navigation.
    outputDir: `../tests/test-results/frontend/${previewRun ? "preview" : "full"}/${name}`,
    use:
      name === "desktop-chrome"
        ? { ...devices["Desktop Chrome"], channel: "chrome" }
        : { ...devices["Pixel 7"], channel: "chrome" },
  })),
});
