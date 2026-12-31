import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// Keep workstation-specific rendering artifacts out of source and normal CI.
export default defineConfig({
  ...base,
  testMatch: "**/heritage.matrix.ts",
  projects: [
    {
      name: "heritage",
      use: {
        channel: "chrome",
        locale: "vi-VN",
        contextOptions: { reducedMotion: "reduce" },
        deviceScaleFactor: 1,
      },
    },
  ],
  snapshotPathTemplate: "{testDir}/../../.tmp/thv04/visual/2.0.0/{arg}{ext}",
  outputDir: "../.tmp/thv04/visual/results",
  updateSnapshots: "none",
});
