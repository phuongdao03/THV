import { afterEach, describe, expect, it, vi } from "vitest";

import RoleUiPreviewPage from "./page";

vi.mock("@/components/preview/role-ui-preview", () => ({
  RoleUiPreview: () => null,
}));
vi.mock("@/components/preview/heritage/pilot", () => ({
  HeritagePilot: () => null,
}));
describe("local heritage pilot", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps the pilot unavailable outside development", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(
      RoleUiPreviewPage({
        params: Promise.resolve({}),
        searchParams: Promise.resolve({ pilot: "home" }),
      }),
    ).rejects.toThrow(/404/);
  });

  it("keeps role previews unchanged without a pilot query", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const page = await RoleUiPreviewPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({ role: "USER", path: "/dashboard" }),
    });
    expect(page.props).toEqual({ role: "USER", path: "/dashboard" });
  });

  it.each([
    ["home", "/"],
    ["works", "/works?query=g%E1%BB%91m"],
    ["detail", "/works"],
    ["community", "/community"],
    ["saved", "/community/saved"],
    ["profile", "/account"],
    ["workspace", "/workspace"],
    ["form", "/dossiers/new"],
    ["wallet", "/wallet"],
    ["review", "/reviews"],
  ])(
    "renders the editorial preview with a separate project link for %s",
    async (pilot, path) => {
      vi.stubEnv("NODE_ENV", "development");
      const page = await RoleUiPreviewPage({
        params: Promise.resolve({}),
        searchParams: Promise.resolve({ pilot, q: "gốm" }),
      });
      expect(page.props).toMatchObject({ screen: pilot, projectHref: path });
    },
  );

  it("rejects unknown destinations", async () => {
    vi.stubEnv("NODE_ENV", "development");
    await expect(
      RoleUiPreviewPage({
        params: Promise.resolve({}),
        searchParams: Promise.resolve({ pilot: "//example.org" }),
      }),
    ).rejects.toThrow(/404/);
  });
});
